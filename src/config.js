const IS_CLOUD = `$(options:control) == 'Cloud'`
const IS_LOCAL = `$(options:control) != 'Cloud'`

export function getConfigFields() {
	return [
		{
			type: 'dropdown',
			id: 'control',
			label: 'Controlled by',
			description: 'With Other, tally software sends the colour, and Companion only changes settings',
			width: 4,
			default: 'Companion',
			choices: [
				{ id: 'Companion', label: 'Companion' },
				{ id: 'Other', label: 'Other' },
				{ id: 'Cloud', label: 'Cloud' },
			],
			disableAutoExpression: true,
		},
		{
			type: 'number',
			id: 'tallynumber',
			label: 'Tally number',
			width: 4,
			default: 0,
			min: 0,
			max: 99,
		},
		{
			type: 'textinput',
			id: 'cloudmac',
			label: 'MAC address of the tally',
			width: 4,
			default: '',
			isVisibleExpression: IS_CLOUD,
		},
		{
			type: 'textinput',
			id: 'manualip',
			label: 'Manual address',
			description: 'Leave this empty to find the tally by its number',
			width: 4,
			default: '',
			isVisibleExpression: IS_LOCAL,
		},
		{
			type: 'number',
			id: 'pooltime',
			label: 'Refresh rate (ms)',
			width: 4,
			default: 100,
			min: 20,
			max: 2000,
			isVisibleExpression: `$(options:control) == 'Companion'`,
		},
		{
			type: 'dropdown',
			id: 'opOnlyMode',
			label: 'LED mode',
			width: 4,
			default: 'OPONLYOFF',
			choices: [
				{ id: 'OPONLYOFF', label: 'Full LED' },
				{ id: 'OPONLY', label: 'Operator only' },
				{ id: 'TLONLY', label: 'Talent only' },
			],
			isVisibleExpression: IS_LOCAL,
		},
		{
			type: 'dropdown',
			id: 'funnyMode',
			label: 'PGM mode',
			width: 4,
			default: 'NORMAL',
			choices: [
				{ id: 'NORMAL', label: 'Normal' },
				{ id: 'FUNNY', label: 'Funny PGM' },
				{ id: 'FUNNYSTATIC', label: 'Static rainbow PGM' },
			],
			isVisibleExpression: IS_LOCAL,
		},
		{
			type: 'dropdown',
			id: 'brightness',
			label: 'Brightness',
			width: 4,
			default: 'HIGH',
			choices: [
				{ id: 'HIGH', label: 'High' },
				{ id: 'MEDIUM', label: 'Medium' },
				{ id: 'LOW', label: 'Low' },
			],
			isVisibleExpression: IS_LOCAL,
		},
	]
}
