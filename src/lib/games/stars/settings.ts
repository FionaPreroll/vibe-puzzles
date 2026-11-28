import { withCommon } from '../../core/settings';

export const STARS_SETTINGS = withCommon([
	{ key: 'autoCrossAround', label: 'Cross out the cells around a star', default: true },
	{
		key: 'autoCrossFull',
		label: 'Cross out the rest of a row, column or region with all its stars',
		default: false
	}
]);

export type StarsSettingKey = (typeof STARS_SETTINGS)[number]['key'];
