#!/usr/bin/env python3
"""Offline synthetic protocol checks. Contains no disk-covering answers."""
import hashlib
import json
import subprocess
import sys
import tempfile
from pathlib import Path
from diskcover_answer import fingerprint

HERE = Path(__file__).resolve().parent

def run(script, *args):
    return subprocess.run([sys.executable, '-B', str(HERE / script), *args], capture_output=True, text=True, encoding='utf-8')

def main():
    if hasattr(sys, 'set_int_max_str_digits'):
        sys.set_int_max_str_digits(0)
    checks = 0
    def check(condition, message):
        nonlocal checks
        if not condition:
            raise AssertionError(message)
        checks += 1
    payload, canonical, digest = fingerprint(1, [4, 0, -8, 0], '0.500000000000000000005')
    expected = '{"coefficients":[-1,0,2],"n":1,"protocol":"diskcover-minpoly-v1","radius":"0.50000000000000000001"}'
    check(canonical == expected, 'canonical integer encoding and half-up rounding')
    check(digest == hashlib.sha256(expected.encode('utf-8')).hexdigest(), 'SHA256 of exact bytes')
    check(fingerprint(1, [-1, 0, 2], '0.500000000000000000005')[2] == digest, 'primitive sign normalization')
    check(fingerprint(1, [-1, 1], '-0')[0]['radius'] == '0.00000000000000000000', 'signed zero')
    big = 10 ** 5000 + 1
    check(fingerprint(1, [big, -1], '0.1')[0]['coefficients'][0] == -big, 'exact huge integer')
    for coefficients, radius in [([1], '0.1'), ([True, 1], '0.1'), ([1.0, 1], '0.1'), ([0, 0], '0.1'), ([1, 1], 'NaN'), ([1, 1], '1.1')]:
        try:
            fingerprint(1, coefficients, radius)
        except ValueError:
            checks += 1
        else:
            raise AssertionError('invalid data accepted')
    for invalid_n in (True, 1.0, "1", None, 0, -1):
        try:
            fingerprint(invalid_n, [-1, 1], "0.5")
        except ValueError:
            checks += 1
        else:
            raise AssertionError("invalid n type or value accepted")
    for invalid_radius in (0.5, 1, True, None):
        try:
            fingerprint(1, [-1, 1], invalid_radius)
        except ValueError:
            checks += 1
        else:
            raise AssertionError("non-string radius accepted")
    with tempfile.TemporaryDirectory(prefix='diskcover synthetic ') as folder:
        coefficients = Path(folder) / '系数.json'
        coefficients.write_text('[4,0,-8,0]', encoding='utf-8')
        args = ['--n', '1', '--coefficients', str(coefficients), '--radius', '0.500000000000000000005']
        result = run('diskcover_answer.py', *args, '--expected-sha256', digest.upper())
        check(result.returncode == 0 and json.loads(result.stdout)['matches_reference'] is True, 'CLI match and normalized digest')
        result = run('diskcover_answer.py', *args, '--expected-sha256', '0' * 64)
        check(result.returncode == 1 and json.loads(result.stdout)['matches_reference'] is False, 'CLI mismatch exit code')
        result = run('diskcover_answer.py', *args, '--expected-sha256', 'bad')
        check(result.returncode == 2, 'CLI input error exit code')
    from score import BASELINES, loads, sample, dump, run as grade, rounded, F
    def check_row(r):
        return grade([dump(r).encode()],loads(BASELINES))[0]
    row=sample()
    check(check_row(row)['score']==913,'joint result')
    row['test']['models'][0]['reasoning_effort']='persistent'
    check(check_row(row)['score']==913,'mode is an identifier')
    row['test']['outcome']='incomplete'
    row['research']['minimal_polynomial'].update(status='missing',correct=None,completed=False,review='unreviewed')
    check(check_row(row)['seconds']=='43200' and 250<=check_row(row)['score']<=500,'cover budget proxy')
    row['research']['optimal_cover'].update(correct=False,review='refuted')
    check(check_row(row)['score']==0,'no accepted cover')
    row=sample()
    row['research']['hardware']['cpu']='unlisted'
    check(check_row(row)['score'] is None,'unknown CPU')
    check(rounded(250,250,F(499)**20,0)==251,'exact half-up')
    check(run('score.py','--example').returncode==0,'offline example')
    print(json.dumps({'synthetic_checks_passed': checks, 'mathematical_solver_executed': False}))

if __name__ == '__main__':
    main()
