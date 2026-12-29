import { lookup as dnsLookup } from 'node:dns/promises'
import { InstanceStatus, UDPHelper } from '@companion-module/base'
import { COLOURS, Tally, toBytes, toPacket } from './tally.js'

const UDP_PORT = 21324
const TIMEOUT = 5000
const RETRY = 5000

const INIT = Buffer.from([2, 255, ...Array(27).fill(0)])

/** When the operator light turns on and off again during a call, in milliseconds after its start */
const CALL_FLASHES = [100, 200, 400, 500, 600, 700, 800, 900, 1000]

/** A tally on the same network: colours over UDP, everything else over HTTP */
export class LocalTally extends Tally {
	#options
	#lookup
	#address
	#udp
	#packet = COLOURS.HIGHNONE.packet
	#refreshTimer
	#retryTimer
	#callTimers = []
	#abort = new AbortController()

	/**
	 * @param {{ host?: string, number: number, sendColour: boolean, refresh: number, modes: string[] }} options
	 * modes are sent when the tally is found
	 * @param {{ onStatus: Function, onLog: Function, onChange: Function }} events
	 */
	constructor(options, events, lookup = dnsLookup) {
		super(events)
		this.#options = options
		this.#lookup = lookup
	}

	start() {
		const { host, number, sendColour } = this.#options
		if (!host && !number) {
			this.events.onStatus(InstanceStatus.BadConfig, 'Enter the number or the address of the tally')
			return
		}
		super.start()
		if (sendColour) this.setColour('HIGHNONE')
		void this.#connect(host || `tally${String(number).padStart(2, '0')}.local`)
	}

	destroy() {
		this.#abort.abort()
		clearInterval(this.#refreshTimer)
		clearTimeout(this.#retryTimer)
		this.#callTimers.forEach(clearTimeout)
		this.#udp?.destroy()
	}

	setColour(id) {
		this.#packet = COLOURS[id].packet
		super.setColour(id)
	}

	setCustomColour(rgb) {
		this.#packet = toPacket(rgb)
		this.colour = 'CUSTOM'
		this.events.onChange()
	}

	setHttpColour(rgb) {
		return this.#get(`COLOR?HEX=${toHex(rgb)}`)
	}

	setMode(mode) {
		if (mode.startsWith('HOLDDATA')) {
			this.isHolding = mode === 'HOLDDATA?H=1'
			this.events.onChange()
		}
		return this.#get(mode)
	}

	call(rgb) {
		this.#callTimers.forEach(clearTimeout)
		const flash = (on) => void this.#get(`OPCOLOR?HEX=${on ? toHex(rgb) : '000000'}`)
		flash(true)
		this.#callTimers = CALL_FLASHES.map((delay, i) => setTimeout(() => flash(i % 2 === 1), delay))
	}

	async #connect(host) {
		if (!this.#udp) {
			try {
				// Looked up once, because the colour is sent many times per second
				const { address } = await this.#lookup(host, { family: 4 })
				if (this.#abort.signal.aborted) return
				this.#address = address
			} catch {
				if (this.#abort.signal.aborted) return
				this.events.onStatus(InstanceStatus.ConnectionFailure, `${host} was not found on the network`)
				this.#retryTimer = setTimeout(() => this.#connect(host), RETRY)
				return
			}
			this.#openUdp()
		}
		for (const mode of this.#options.modes) {
			if (await this.#get(mode)) continue
			if (!this.#abort.signal.aborted) this.#retryTimer = setTimeout(() => this.#connect(host), RETRY)
			return
		}
	}

	#openUdp() {
		this.#udp = new UDPHelper(this.#address, UDP_PORT)
		this.#udp.on('error', (err) => this.events.onLog('debug', `UDP error: ${err.message}`))
		this.#udp.on('listening', () => {
			this.#udp.send(INIT)
			if (this.#options.sendColour)
				this.#refreshTimer = setInterval(() => this.#udp.send(this.#packet), this.#options.refresh)
		})
	}

	/** @returns {Promise<boolean>} whether the tally answered */
	async #get(path) {
		if (!this.#address) {
			this.events.onLog('warn', 'The tally was not found yet, so the command was not sent')
			return false
		}
		try {
			const response = await fetch(`http://${this.#address}/${path}`, {
				signal: AbortSignal.any([this.#abort.signal, AbortSignal.timeout(TIMEOUT)]),
			})
			await response.text()
			this.events.onStatus(InstanceStatus.Ok)
			return true
		} catch (err) {
			if (this.#abort.signal.aborted) return false
			const reason = err.name === 'TimeoutError' ? 'The tally does not answer' : err.cause?.message || err.message
			this.events.onStatus(InstanceStatus.ConnectionFailure, reason)
			this.events.onLog('debug', `HTTP request failed: ${reason}`)
			return false
		}
	}
}

const toHex = (rgb) => Buffer.from(toBytes(rgb)).toString('hex')
