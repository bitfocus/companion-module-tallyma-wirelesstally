import { combineRgb } from '@companion-module/base'

const WHITE = combineRgb(255, 255, 255)
const BLACK = combineRgb(0, 0, 0)
const RED = combineRgb(255, 0, 0)
const GREEN = combineRgb(0, 255, 0)

export const STYLES = {
	PGM: { color: WHITE, bgcolor: RED },
	PRV: { color: WHITE, bgcolor: GREEN },
	DARK: { color: WHITE, bgcolor: BLACK },
	LOWSTR: { color: WHITE, bgcolor: combineRgb(204, 0, 153) },
	LOWREC: { color: WHITE, bgcolor: RED },
	CUSTOMCOLOR: { color: combineRgb(100, 100, 100), bgcolor: BLACK },
	HOLDDATA: { color: WHITE, bgcolor: RED },
	UNHOLDDATA: { color: WHITE, bgcolor: GREEN },
}

export function getFeedbacks(instance) {
	const feedback = (id, name, description, isActive) => ({
		[id]: {
			type: 'boolean',
			name,
			description,
			defaultStyle: STYLES[id],
			options: [],
			callback: () => !!instance.tally && isActive(instance.tally),
		},
	})
	const colour = (id, name, value) => feedback(id, name, 'Reflects the Tally color', (tally) => tally.colour === value)
	return {
		...colour('PGM', 'PGM State', 'HIGHRED'),
		...colour('PRV', 'PRV State', 'HIGHGREEN'),
		...colour('DARK', 'DARK State', 'HIGHNONE'),
		...colour('LOWSTR', 'Streaming State', 'LOWSTR'),
		...colour('LOWREC', 'Recording State', 'LOWREC'),
		...colour('CUSTOMCOLOR', 'Custom Color State', 'CUSTOM'),
		...feedback(
			'HOLDDATA',
			'Hold Data Enabled',
			'Returns if the tally is ignoring Server Data',
			(tally) => tally.isHolding === true,
		),
		...feedback(
			'UNHOLDDATA',
			'Hold Data Disabled',
			'Returns if the tally is using Server Data',
			(tally) => tally.isHolding === false,
		),
	}
}
