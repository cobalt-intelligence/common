import type { IUCCData } from './index';

// npm run build compiles this file with tsc (CI builds before it tests; jest itself only transpiles), so the assignments
// below are the real test: the field is optional, takes only its three words, and a filing written before it existed
// still fits.
const debtors = [{ name: 'SAMPLE HARBOR LLC' }];
const securedParties = [{ name: 'EXAMPLE COMMUNITY BANK' }];

describe('IUCCData.normalizedStatus', () => {
    it('accepts a filing without a normalized status', () => {
        const filing: IUCCData = { fileNumber: '202600000000001', debtors, securedParties, type: 'UCC Financing Statement', filingDate: '03/02/2026', status: 'ACTIVE' };

        expect(filing.normalizedStatus).toBeUndefined();
    });

    it('carries one of its three words beside the state\'s own status word', () => {
        const filings: IUCCData[] = [
            { fileNumber: '202600000000001', debtors, securedParties, type: 'UCC Financing Statement', filingDate: '03/02/2026', status: 'ACTIVE', normalizedStatus: 'Active' },
            { fileNumber: '201900000000002', debtors, securedParties, type: 'UCC Financing Statement', filingDate: '06/14/2019', status: 'LAPSED', normalizedStatus: 'Inactive' },
            { fileNumber: '202300000000003', debtors, securedParties, type: 'UCC Financing Statement', filingDate: '09/05/2023', status: 'ACTIVE', normalizedStatus: 'Unconfirmed' }
        ];
        const words: Array<IUCCData['normalizedStatus']> = filings.map(filing => filing.normalizedStatus);

        expect(words).toEqual(['Active', 'Inactive', 'Unconfirmed']);
        expect(filings.map(filing => filing.status)).toEqual(['ACTIVE', 'LAPSED', 'ACTIVE']);
    });

    it('takes no other word', () => {
        // @ts-expect-error: a word outside the three does not compile
        const filing: IUCCData = { fileNumber: '202600000000004', debtors, securedParties, type: 'UCC Financing Statement', filingDate: '03/02/2026', normalizedStatus: 'Terminated' };

        expect(filing.fileNumber).toBe('202600000000004');
    });
});
