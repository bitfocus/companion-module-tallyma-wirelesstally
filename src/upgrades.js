// Companion counts how many of these have run, so only ever append to this list
export const UpgradeScripts = [
	// 2.0.0: numbers were text, and 0.0.0.0 meant that there is no manual address
	(_context, { config }) => {
		const result = { updatedConfig: null, updatedActions: [], updatedFeedbacks: [] }
		if (!config) return result
		for (const [id, fallback] of [
			['tallynumber', 0],
			['pooltime', 100],
		]) {
			if (typeof config[id] !== 'string') continue
			config[id] = Number(config[id]) || fallback
			result.updatedConfig = config
		}
		if (config.manualip === '0.0.0.0') {
			config.manualip = ''
			result.updatedConfig = config
		}
		return result
	},
]
