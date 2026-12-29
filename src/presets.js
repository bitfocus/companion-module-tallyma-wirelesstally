import { combineRgb } from '@companion-module/base'
import { STYLES } from './feedbacks.js'

const WHITE = combineRgb(255, 255, 255)
const BLACK = combineRgb(0, 0, 0)
const PURPLE = combineRgb(255, 0, 255)

export function getPresets(tallyNumber) {
	const preset = (name, text, size, actionId, options, feedbackId, style = STYLES[feedbackId]) => ({
		type: 'simple',
		name,
		style: { text: `Tally ${tallyNumber} ${text}`, size, color: WHITE, bgcolor: BLACK },
		steps: [{ down: [{ actionId, options }], up: [] }],
		feedbacks: feedbackId ? [{ feedbackId, options: {}, style }] : [],
	})
	const send = (name, text, color, feedbackId) => preset(name, text, 18, 'send', { color }, feedbackId)
	const mode = (name, text, size, tallymode, feedbackId) =>
		preset(name, text, size, 'changetallymode', { tallymode }, feedbackId)

	const presets = {
		pgm: send('PGM', 'PGM', 'HIGHRED', 'PGM'),
		prv: send('PRV', 'PRV', 'HIGHGREEN', 'PRV'),
		dark: send('Off', 'Dark', 'HIGHNONE', 'DARK'),
		streaming: send('Streaming', 'STR', 'LOWSTR', 'LOWSTR'),
		recording: send('Recording', 'REC', 'LOWREC', 'LOWREC'),
		custom: preset('Custom Color', 'CUSTOM', 15, 'sendcustomcolor', { color: PURPLE }, 'CUSTOMCOLOR', {
			color: WHITE,
			bgcolor: PURPLE,
		}),
		http_custom: preset('HTTP Custom Color', 'HTTP CUSTOM', 14, 'sendcustomcolorhttp', { color: PURPLE }),
		call: preset('Tally Call', 'CALL', 18, 'operatorcall', { opcolor: WHITE }),
		led_talent: mode('Talent Led', 'Talent Led', 15, 'TLONLY'),
		led_operator: mode('Operator Led', 'Operator Led', 15, 'OPONLY'),
		led_full: mode('Full Led', 'Full Led', 18, 'OPONLYOFF'),
		pgm_rainbow: mode('Rainbow PGM', 'RGB PGM', 18, 'FUNNY'),
		pgm_static_rainbow: mode('Static Rainbow PGM', 'S.RGB PGM', 18, 'FUNNYSTATIC'),
		pgm_normal: mode('Normal PGM', 'Normal PGM', 15, 'NORMAL'),
		brightness_high: mode('High Brightness', 'High Bright', 15, 'HIGH'),
		brightness_medium: mode('Medium Brightness', 'Medium Bright', 15, 'MEDIUM'),
		brightness_low: mode('Low Brightness', 'Low Bright', 15, 'LOW'),
		hold: mode('Hold Server Data', 'Hold Server Data', 14, 'HOLDDATA?H=1', 'HOLDDATA'),
		resume: mode('Resume Server Data', 'Resume Server Data', 14, 'HOLDDATA?H=0', 'UNHOLDDATA'),
		reset: mode('--CAUTION-- Reset ALL Tally Data', 'RESET ALL', 15, 'resetallsettings'),
	}
	return { presets, structure: [{ id: 'functions', name: 'Functions', definitions: Object.keys(presets) }] }
}
