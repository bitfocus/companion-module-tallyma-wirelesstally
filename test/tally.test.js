import assert from 'node:assert/strict'
import dgram from 'node:dgram'
import { once } from 'node:events'
import { test } from 'node:test'
import { CloudTally } from '../src/cloud.js'
import { LocalTally } from '../src/local.js'
import { COLOURS, toPacket } from '../src/tally.js'
import { UpgradeScripts } from '../src/upgrades.js'

const events = (seen = {}) => ({
	onStatus: (status) => (seen.status = status),
	onLog: () => {},
	onChange: () => {},
})

test('makes the packets', () => {
	assert.equal(COLOURS.HIGHRED.packet.toString('hex'), '0205' + 'ff0000'.repeat(9))
	assert.equal(toPacket(0x0102ff).toString('hex'), '0205' + '0102ff'.repeat(9))
})

test('finds the tally by its number, then sends the modes and the colour', async (t) => {
	const receiver = dgram.createSocket('udp4')
	receiver.bind(21324, '127.0.0.1')
	t.after(() => receiver.close())
	await once(receiver, 'listening')
	const urls = []
	t.mock.method(globalThis, 'fetch', async (url) => {
		urls.push(url)
		return new Response('OK')
	})
	let hostname
	const seen = {}
	const tally = new LocalTally(
		{ number: 7, sendColour: true, refresh: 20, modes: ['NORMAL', 'HIGH', 'OPONLYOFF'] },
		events(seen),
		async (host) => {
			hostname = host
			return { address: '127.0.0.1' }
		},
	)
	t.after(() => tally.destroy())
	tally.start()
	const [first] = await once(receiver, 'message')
	assert.equal(first.toString('hex'), '02ff' + '00'.repeat(27))
	tally.setColour('LOWREC')
	const [second] = await once(receiver, 'message')
	assert.deepEqual([...second], [5, 5, 3])
	assert.equal(hostname, 'tally07.local')
	assert.deepEqual(
		urls,
		['NORMAL', 'HIGH', 'OPONLYOFF'].map((mode) => `http://127.0.0.1/${mode}`),
	)
	assert.equal(seen.status, 'ok')
})

test('asks for the settings it needs', () => {
	const seen = {}
	new LocalTally({ number: 0, modes: [] }, events(seen)).start()
	assert.equal(seen.status, 'bad_config')
	seen.status = undefined
	new CloudTally({ mac: '' }, events(seen)).start()
	assert.equal(seen.status, 'bad_config')
})

test('converts the settings', () => {
	const upgrade = (config) => UpgradeScripts[0]({ currentConfig: {} }, { config }).updatedConfig
	assert.deepEqual(upgrade({ tallynumber: '3', pooltime: '100', manualip: '0.0.0.0' }), {
		tallynumber: 3,
		pooltime: 100,
		manualip: '',
	})
	assert.equal(upgrade({ tallynumber: 3, pooltime: 100, manualip: '10.0.0.1' }), null)
})
