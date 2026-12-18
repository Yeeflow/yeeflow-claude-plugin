import { object, requireValue } from './values.js';
/** Check the exact selected identity against a freshly obtained host contract. */
export function validateHostModelOptions(model, contract) {
    requireValue(typeof model.Id === 'string' && model.Id.length > 0 && typeof model.Type === 'string'
        && typeof model.ConnectionId === 'string', 'AkAgentModelSelectionUnavailable', 'Model');
    const options = object(object(contract, 'contract').ModelOptions, 'ModelOptions');
    const identity = (value) => {
        const v = object(value, 'Selection');
        return v.Id === model.Id && v.Type === model.Type && v.ConnectionId === model.ConnectionId;
    };
    const matches = Array.isArray(options.Models) ? options.Models.filter(value => {
        const entry = object(value, 'ModelOptions.Models');
        return entry.Selection != null && identity(entry.Selection);
    }) : [];
    const isDefault = options.DefaultSelection != null && identity(options.DefaultSelection);
    requireValue(matches.length === 1 || isDefault && matches.length === 0, 'AkAgentModelSelectionUnavailable', 'Model');
    if (model.Temperature != null) {
        requireValue(matches.length === 1 && object(matches[0], 'model').AllowTemperature === true
            && typeof model.Temperature === 'number' && Number.isFinite(model.Temperature)
            && model.Temperature >= 0 && model.Temperature <= 2, 'AkAgentModelTemperatureUnsupported', 'Model.Temperature');
    }
}
