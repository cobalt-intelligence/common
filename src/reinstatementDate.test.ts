import type { IBusiness } from './index';

// npm run build compiles this file with tsc (CI builds before it tests; jest itself only transpiles), so the assignments
// below are the real test: the field is optional and holds the state's own text, and a business written before it
// existed still fits.
describe('reinstatementDate', () => {
    it('accepts a business without a reinstatement date', () => {
        const business: IBusiness = { title: 'SAMPLE HARBOR LLC', status: 'Inactive', inactiveDate: '06/30/2013' };

        expect(business.reinstatementDate).toBeUndefined();
    });

    it('carries the reinstatement date beside the earlier dissolution date, as the state writes them', () => {
        const business: IBusiness = {
            title: 'SAMPLE HARBOR LLC',
            status: 'Active',
            normalizedStatus: 'Active',
            inactiveDate: '06/30/2013',
            reinstatementDate: '11/04/2015'
        };
        const reinstatementDateText: string | undefined = business.reinstatementDate;

        expect(reinstatementDateText).toBe('11/04/2015');
        expect(business.inactiveDate).toBe('06/30/2013');
    });
});
