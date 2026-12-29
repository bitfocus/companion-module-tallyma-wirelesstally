import { InstanceBase } from '@companion-module/base'
import { getActions } from './actions.js'
import { CloudTally } from './cloud.js'
import { getConfigFields } from './config.js'
import { getFeedbacks } from './feedbacks.js'
import { LocalTally } from './local.js'
import { getPresets } from './presets.js'
import { UpgradeScripts } from './upgrades.js'

export { UpgradeScripts }

export default class WirelessTallyInstance extends InstanceBase {
	/** @type {LocalTally | CloudTally | undefined} */
	tally

	async init(config) {
		this.setActionDefinitions(getActions(this))
		this.setFeedbackDefinitions(getFeedbacks(this))
		await this.configUpdated(config)
	}

	async configUpdated(config) {
		await this.destroy()
		const { structure, presets } = getPresets(config.tallynumber)
		this.setPresetDefinitions(structure, presets)
		const events = {
			onStatus: (status, message) => this.updateStatus(status, message),
			onLog: (level, message) => this.log(level, message),
			onChange: () => this.checkAllFeedbacks(),
		}
		this.tally =
			config.control === 'Cloud'
				? new CloudTally({ mac: config.cloudmac }, events)
				: new LocalTally(
						{
							host: config.manualip,
							number: config.tallynumber,
							sendColour: config.control === 'Companion',
							refresh: config.pooltime,
							modes: [config.funnyMode, config.brightness, config.opOnlyMode],
						},
						events,
					)
		this.checkAllFeedbacks()
		this.tally.start()
	}

	async destroy() {
		this.tally?.destroy()
		this.tally = undefined
	}

	getConfigFields() {
		return getConfigFields()
	}
}
