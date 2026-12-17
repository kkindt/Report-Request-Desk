import { sampleRequests } from '../requests/sampleRequests';
import { fromFormValues, toFormValues, type RequestFormValues } from './validation';

describe('form values and request fields', () => {
  it('round-trips a request through the form unchanged', () => {
    const request = sampleRequests[0];
    const fields = fromFormValues(toFormValues(request));
    expect(fields).toEqual({
      title: request.title,
      description: request.description,
      branch: request.branch,
      format: request.format,
      sections: request.sections,
      neededBy: request.neededBy,
    });
  });

  it('trims text and defaults an unset format to a table', () => {
    const values: RequestFormValues = { title: '  Weekly volume ', description: ' Detail ', branch: 'north', format: '', sections: ['totals'], neededBy: 'no-rush' };
    expect(fromFormValues(values)).toMatchObject({ title: 'Weekly volume', description: 'Detail', format: 'table' });
  });
});
