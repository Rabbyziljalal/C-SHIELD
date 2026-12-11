/* ==========================================================================
   C-SHIELD Code Analyzer
   Preliminary Rule-Based Code Screening (NOT a trained ML model)
   ========================================================================== */

const CShieldAnalyzer = (() => {
  const patterns = [
    {
      id: 'gets',
      name: 'gets() usage',
      regex: /\bgets\s*\(/gi,
      severity: 'high',
      description: 'The gets() function does not perform bounds checking and is inherently unsafe. It has been removed from the C11 standard.',
      recommendation: 'Use fgets() with a specified buffer size instead.'
    },
    {
      id: 'strcpy',
      name: 'strcpy() usage',
      regex: /\bstrcpy\s*\(/gi,
      severity: 'high',
      description: 'strcpy() copies strings without bounds checking on the destination buffer, potentially causing buffer overflow.',
      recommendation: 'Use strncpy() or strncat() with explicit size limits, or safer alternatives like strcpy_s().'
    },
    {
      id: 'strcat',
      name: 'strcat() usage',
      regex: /\bstrcat\s*\(/gi,
      severity: 'high',
      description: 'strcat() appends strings without checking destination buffer capacity.',
      recommendation: 'Use strncat() with explicit size limits.'
    },
    {
      id: 'sprintf',
      name: 'sprintf() usage',
      regex: /\bsprintf\s*\(/gi,
      severity: 'high',
      description: 'sprintf() writes formatted output to a string without bounds checking on the destination buffer.',
      recommendation: 'Use snprintf() with explicit buffer size limits.'
    },
    {
      id: 'scanf_s',
      name: 'Unbounded scanf %s',
      regex: /scanf\s*\(\s*"[^"]*%s[^"]*"\s*,/gi,
      severity: 'high',
      description: 'scanf() with %s specifier reads input without width limit, potentially overflowing the target buffer.',
      recommendation: 'Use scanf("%Ns", ...) with a width limit N, or use fgets() followed by parsing.'
    },
    {
      id: 'memcpy',
      name: 'memcpy/memmove usage',
      regex: /\b(memcpy|memmove)\s*\(/gi,
      severity: 'medium',
      description: 'memcpy() and memmove() copy memory without validating that the destination buffer is large enough.',
      recommendation: 'Ensure the destination buffer size is validated before the copy operation.'
    },
    {
      id: 'fixed_array',
      name: 'Fixed-size character array',
      regex: /char\s+\w+\s*\[\s*\d+\s*\]/g,
      severity: 'low',
      description: 'Fixed-size character arrays may be vulnerable if written to without bounds checking.',
      recommendation: 'Validate all write operations against the array size. Consider dynamic allocation with size validation.'
    },
    {
      id: 'vsprintf',
      name: 'vsprintf() usage',
      regex: /\bvsprintf\s*\(/gi,
      severity: 'high',
      description: 'vsprintf() writes formatted output from a va_list without bounds checking.',
      recommendation: 'Use vsnprintf() with explicit buffer size limits.'
    }
  ];

  const boundedApis = [
    'fgets', 'strncpy', 'strncat', 'snprintf', 'strncpy_s', 'strncat_s',
    'strcpy_s', 'strcat_s', 'sprintf_s', 'vsnprintf_s', 'memcpy_s', 'memmove_s'
  ];

  const analyze = (code) => {
    const findings = [];
    const lines = code.split('\n');
    patterns.forEach(pattern => {
      let match;
      while ((match = pattern.regex.exec(code)) !== null) {
        const beforeMatch = code.substring(0, match.index);
        const lineNumber = (beforeMatch.match(/\n/g) || []).length + 1;
        const lineContent = lines[lineNumber - 1] || '';
        findings.push({
          id: pattern.id,
          pattern: pattern.name,
          matched: match[0],
          line: lineNumber,
          lineContent: lineContent.trim(),
          severity: pattern.severity,
          description: pattern.description,
          recommendation: pattern.recommendation
        });
      }
    });
    findings.sort((a, b) => a.line - b.line);
    return {
      findings,
      totalFindings: findings.length,
      bySeverity: {
        high: findings.filter(f => f.severity === 'high').length,
        medium: findings.filter(f => f.severity === 'medium').length,
        low: findings.filter(f => f.severity === 'low').length
      },
      boundedApisFound: findBoundedApis(code)
    };
  };

  const findBoundedApis = (code) => {
    const found = [];
    boundedApis.forEach(api => {
      if (new RegExp(`\\b${api}\\b`, 'g').test(code)) {
        found.push(api);
      }
    });
    return found;
  };

  const generateReport = (code, results) => {
    let report = 'C-SHIELD Preliminary Rule-Based Code Screening Report\n';
    report += '=' .repeat(60) + '\n\n';
    report += `Total findings: ${results.totalFindings}\n`;
    report += `High severity: ${results.bySeverity.high}\n`;
    report += `Medium severity: ${results.bySeverity.medium}\n`;
    report += `Low severity: ${results.bySeverity.low}\n\n`;
    report += 'IMPORTANT DISCLAIMER:\n';
    report += 'Pattern-based screening is not proof of a vulnerability or proof of safety.\n';
    report += 'It does not replace a compiler, static analyzer, human code review, or trained ML model.\n\n';
    report += 'Findings:\n';
    report += '-' .repeat(60) + '\n\n';
    results.findings.forEach((f, i) => {
      report += `${i + 1}. [${f.pattern}] Line ${f.line}\n`;
      report += `   Severity: ${f.severity}\n`;
      report += `   Pattern: ${f.matched}\n`;
      report += `   Code: ${f.lineContent}\n`;
      report += `   Description: ${f.description}\n`;
      report += `   Recommendation: ${f.recommendation}\n\n`;
    });
    if (results.boundedApisFound.length > 0) {
      report += 'Potentially bounded APIs found (for context):\n';
      report += results.boundedApisFound.join(', ') + '\n\n';
    }
    report += 'End of Report\n';
    return report;
  };

  const generateJsonReport = (code, results) => {
    const report = {
      tool: 'C-SHIELD Preliminary Rule-Based Code Screening',
      disclaimer: 'Pattern-based screening is not proof of a vulnerability or proof of safety. It does not replace a compiler, static analyzer, human code review, or trained ML model.',
      timestamp: new Date().toISOString(),
      summary: {
        totalFindings: results.totalFindings,
        bySeverity: results.bySeverity,
        boundedApisFound: results.boundedApisFound
      },
      findings: results.findings
    };
    return JSON.stringify(report, null, 2);
  };

  return {
    analyze,
    patterns,
    generateReport,
    generateJsonReport,
    boundedApis
  };
})();
