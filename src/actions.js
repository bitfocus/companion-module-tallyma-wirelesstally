import { combineRgb } from '@companion-module/base'

const CHOICES_COLOR = [
	{ id: 'HIGHNONE', label: 'DARK' },
	{ id: 'HIGHRED', label: 'PGM / RED' },
	{ id: 'HIGHGREEN', label: 'PRV / GREEN' },
	{ id: 'LOWSTR', label: 'STREAMING' },
	{ id: 'LOWREC', label: 'RECORDING' },
]

const CHOICES_MODE = [
	{ id: 'NORMAL', label: 'Normal Mode' },
	{ id: 'FUNNY', label: 'Funny Rainbow Mode' },
	{ id: 'FUNNYSTATIC', label: 'Static Rainbow Mode' },
	{ id: 'OPONLY', label: 'Operator Side Led Only Mode' },
	{ id: 'TLONLY', label: 'Talent Side Led Only Mode' },
	{ id: 'OPONLYOFF', label: 'Full Led Mode' },
	{ id: 'HIGH', label: 'High Brightness' },
	{ id: 'MEDIUM', label: 'Medium Brightness' },
	{ id: 'LOW', label: 'Low Brightness' },
	{ id: 'HOLDDATA?H=1', label: 'Hold Server Data' },
	{ id: 'HOLDDATA?H=0', label: 'Resume Server Data' },
	{ id: 'resetallsettings', label: '--CAUTION-- Reset ALL Tally Data' },
]

export function getActions(instance) {
	return {
		send: {
			name: 'Send Tally Color',
			options: [{ type: 'dropdown', id: 'color', label: 'Tally Color:', default: 'HIGHNONE', choices: CHOICES_COLOR }],
			callback: ({ options }) => instance.tally?.setColour(options.color),
		},
		sendcustomcolor: {
			name: 'Send Custom Tally Color',
			options: [{ type: 'colorpicker', id: 'color', label: 'Custom Tally Color:', default: combineRgb(255, 0, 0) }],
			callback: ({ options }) => instance.tally?.setCustomColour(options.color),
		},
		sendcustomcolorhttp: {
			name: 'Send HTTP Custom Tally Color',
			options: [
				{ type: 'colorpicker', id: 'color', label: 'Custom HTTP Tally Color:', default: combineRgb(255, 0, 0) },
			],
			callback: ({ options }) => instance.tally?.setHttpColour(options.color),
		},
		changetallymode: {
			name: 'Change Tally Mode',
			options: [
				{ type: 'dropdown', id: 'tallymode', label: 'Custom Tally Mode:', default: 'NORMAL', choices: CHOICES_MODE },
			],
			callback: ({ options }) => instance.tally?.setMode(options.tallymode),
		},
		operatorcall: {
			name: 'Operator Call',
			options: [
				{
					type: 'colorpicker',
					id: 'opcolor',
					label: 'Operator Led Color:',
					default: combineRgb(150, 150, 150),
				},
			],
			callback: ({ options }) => instance.tally?.call(options.opcolor),
		},
	}
}
