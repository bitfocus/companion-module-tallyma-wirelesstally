import { InstanceStatus } from '@companion-module/base'

const solid = (r, g, b) => Buffer.from([2, 5, ...Array(9).fill([r, g, b]).flat()])

/** Colours that the tally knows by name, and their code in cloud mode */
export const COLOURS = {
	HIGHNONE: { packet: solid(0, 0, 0), cloud: '0' },
	HIGHRED: { packet: solid(255, 0, 0), cloud: '1' },
	HIGHGREEN: { packet: solid(0, 255, 0), cloud: '2' },
	LOWREC: { packet: Buffer.from([5, 5, 3]), cloud: '3' },
	LOWSTR: { packet: Buffer.from([5, 5, 4]), cloud: '4' },
}

/** What both kinds of connection have in common: the state that the feedbacks show */
export class Tally {
	/** @type {string | undefined} one of COLOURS, or CUSTOM */
	colour
	/** @type {boolean | undefined} whether the tally ignores its server */
	isHolding

	/** @param {{ onStatus: Function, onLog: Function, onChange: Function }} events */
	constructor(events) {
		this.events = events
	}

	/** @param {string} id one of COLOURS */
	setColour(id) {
		this.colour = id
		this.events.onChange()
	}

	setCustomColour(_rgb) {
		this.#unavailable()
	}

	setHttpColour(_rgb) {
		this.#unavailable()
	}

	setMode(_mode) {
		this.#unavailable()
	}

	#unavailable() {
		this.events.onLog('warn', 'This action is not available in cloud mode')
	}

	start() {
		this.events.onStatus(InstanceStatus.Connecting)
	}
}

export const toBytes = (rgb) => [(rgb >> 16) & 0xff, (rgb >> 8) & 0xff, rgb & 0xff]
export const toPacket = (rgb) => solid(...toBytes(rgb))
