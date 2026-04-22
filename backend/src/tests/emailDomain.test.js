import { isStudentEmail, isDisposable, extractDomain } from '../utils/emailDomain.js';

describe('emailDomain utils', () => {
  test('extractDomain', () => {
    expect(extractDomain('a@b.com')).toBe('b.com');
    expect(extractDomain('a@NUST.EDU.PK')).toBe('nust.edu.pk');
    expect(extractDomain('')).toBe('');
  });

  test('isStudentEmail accepts .edu.pk subdomains', () => {
    expect(isStudentEmail('a@nust.edu.pk')).toBe(true);
    expect(isStudentEmail('a@pu.edu.pk')).toBe(true);
    expect(isStudentEmail('a@sub.uet.edu.pk')).toBe(true);
  });

  test('isStudentEmail rejects other TLDs', () => {
    expect(isStudentEmail('a@nust.edu')).toBe(false);
    expect(isStudentEmail('a@edu.pk.scam.com')).toBe(false);
    expect(isStudentEmail('a@gmail.com')).toBe(false);
  });

  test('isDisposable flags known temp providers', () => {
    expect(isDisposable('x@mailinator.com')).toBe(true);
    expect(isDisposable('x@gmail.com')).toBe(false);
  });
});
