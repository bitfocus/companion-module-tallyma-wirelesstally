import { InstanceStatus } from '@companion-module/base'
import mqtt from 'mqtt'
import { COLOURS, Tally } from './tally.js'

const SERVER = 'mqtt://jnsl.asuscomm.com:18069'
const CALL = '9'
const CONNECTED = '10'

/** A tally on another network, through the MQTT server of Tally-MA. The topic is the MAC address of the tally. */
export class CloudTally extends Tally {
	#topic
	#server
	#client

	/**
	 * @param {{ mac: string, server?: string }} options
	 * @param {{ onStatus: Function, onLog: Function, onChange: Function }} events
	 */
	constructor({ mac, server = SERVER }, events) {
		super(events)
		this.#topic = mac?.trim().toUpperCase()
		this.#server = server
	}

	start() {
		if (!this.#topic) {
			this.events.onStatus(InstanceStatus.BadConfig, 'Enter the MAC address of the tally')
			return
		}
		super.start()
		this.#client = mqtt.connect(this.#server, {
			clientId: `CMPNSRV_${Math.random().toString(16).slice(2, 10)}`,
			queueQoSZero: false,
			reconnectPeriod: 5000,
		})
		this.#client.on('connect', () => {
			this.events.onStatus(InstanceStatus.Ok)
			this.#client.publish(this.#topic, CONNECTED, { retain: true })
		})
		this.#client.on('offline', () => this.events.onStatus(InstanceStatus.Disconnected, 'The cloud server is offline'))
		this.#client.on('error', (err) => {
			this.events.onStatus(InstanceStatus.ConnectionFailure, err.message)
			this.events.onLog('warn', `Cloud server: ${err.message}`)
		})
	}

	destroy() {
		if (this.#client?.connected) this.#client.publish(this.#topic, CONNECTED, { retain: true })
		this.#client?.removeAllListeners('offline')
		this.#client?.end()
	}

	setColour(id) {
		if (this.#publish(COLOURS[id].cloud)) super.setColour(id)
	}

	call() {
		this.#publish(CALL)
	}

	#publish(message) {
		if (!this.#client?.connected) {
			this.events.onLog('warn', 'Not connected to the cloud server, so the command was not sent')
			return false
		}
		this.#client.publish(this.#topic, message)
		return true
	}
}
