/* ==========================================================================
   C-SHIELD Research Data
   Verified data from Buffer_Overflow_Detection_Final_Paper_Corrected.pdf
   ========================================================================== */

const CShieldData = {
  site: {
    name: 'C-SHIELD',
    subtitle: 'Cybersecurity Research Platform for Buffer Overflow Detection',
    thesisTitle: 'Machine Learning-Assisted Detection of Buffer Overflow Vulnerabilities in C Programs',
    paperTitle: 'How Far Do Lightweight Code Features Go? Group-Aware Cross-Dataset Evaluation and Bounds-Aware Features for Buffer Overflow Detection in C/C++',
    pdfPath: './research/Buffer_Overflow_Detection_Final_Paper_Corrected.pdf',
    repoUrl: 'https://github.com/YOUR_USERNAME/C-SHIELD'
  },

  datasets: {
    juliet: {
      name: 'Juliet Test Suite — CWE-806',
      type: 'Controlled Synthetic Benchmark',
      samples: 1824,
      bad: 912,
      good: 912,
      groups: 912,
      copyOperations: 'Six',
      labelSource: 'Controlled testcase construction',
      description: 'A controlled synthetic benchmark used for unseen-variant evaluation. A single capacity comparison separates Bad and Good samples perfectly, which can be misleading when a model learns construction artefacts rather than vulnerability semantics.',
      limitation: 'May teach models to recognize benchmark construction patterns rather than real vulnerability semantics.'
    },
    bigvul: {
      name: 'Big-Vul',
      type: 'Real-World Vulnerability Dataset',
      samples: 26593,
      nonVulnerable: 24459,
      vulnerable: 2134,
      cves: 641,
      positiveClass: 'CWE-119 OR CWE-120',
      labelSource: 'Code changes and CVE information',
      description: 'Labels are associated with code changes and CVE information. Group-aware evaluation is used to prevent data leakage through CVE clusters.',
      limitation: 'Labels derive from CVE associations and code-change labeling and were not manually verified; mixed-label groups do not by themselves establish label noise.'
    },
    draper: {
      name: 'Draper VDISC',
      type: 'Large-Scale Static Analysis Dataset',
      samples: 1239634,
      nonVulnerable: 1191955,
      vulnerable: 47679,
      partitions: 'Predefined train, validation, and test',
      positiveClass: 'CWE-119 OR CWE-120',
      labelSource: 'Static analysis tools',
      description: 'Labels derive from static analysis tools. The dataset includes predefined train, validation, and test partitions.',
      limitation: 'Scale and static-analysis label provenance may affect feature behaviour and transfer characteristics.'
    }
  },
  features: {
    lightweight25: [
      'Code size', 'Line count', 'Token count', 'Identifier count',
      'Function calls', 'Conditions', 'Pointer indicators',
      'Array access', 'Memory API usage', 'String API usage'
    ],
    boundsfeat16: [
      'Buffer capacity evidence', 'Length argument patterns',
      'Array-writing loops', 'Guard-related evidence',
      'Copy patterns', 'Formatting patterns'
    ],
    boundsfeat13: [
      'B1: Write-loop bound evidence',
      'B2: Length argument consistency',
      'B3: Array index bound check',
      'B4: Guard condition presence',
      'B5: Copy operation boundedness',
      'B6: Format string argument count',
      'B7: Buffer size vs write size',
      'B8: Null termination evidence',
      'B9: Pointer arithmetic bounds',
      'B10: Stack canary presence',
      'B11: Length validation before copy',
      'B12: Buffer overflow guard macros',
      'B13: Safe API usage pattern'
    ]
  },

  models: {
    lr: {
      id: 'lr',
      name: 'Logistic Regression',
      type: 'classical',
      description: 'A linear classification model that estimates the probability of vulnerability using the logistic function. Included as an interpretable baseline.',
      role: 'Primary baseline for all experiments; used in transfer and BoundsFeat studies.'
    },
    rf: {
      id: 'rf',
      name: 'Random Forest',
      type: 'classical',
      description: 'An ensemble of decision trees that reduces variance through bagging. Included for its robustness to feature noise.',
      role: 'Strong classical baseline; best performer on Draper in-domain (original experiment).'
    },
    et: {
      id: 'et',
      name: 'Extra Trees',
      type: 'classical',
      description: 'Extremely randomized trees with extra randomness in split selection. Included for diversity in ensemble behaviour.',
      role: 'Classical baseline; used with 25 + B13 features in unified re-evaluation on Draper.'
    },
    xgb: {
      id: 'xgb',
      name: 'XGBoost',
      type: 'classical',
      description: 'Gradient boosting with regularization. Included as a strong boosting baseline.',
      role: 'Classical baseline; best F1 with 25 + B13 on Draper in unified re-evaluation.'
    },
    codebert: {
      id: 'codebert',
      name: 'CodeBERT',
      type: 'deeplearning',
      description: 'A fine-tuned transformer-based reference model for code understanding. Evaluated separately as a deep learning reference, not part of the four classical models.',
      role: 'Deep learning reference model; in-domain Big-Vul evaluation and cross-dataset transfer study.'
    }
  },
  resultsOriginal: {
    bigvul25: {
      dataset: 'Big-Vul',
      featureSet: '25 lightweight features',
      protocol: 'Original experiment (Section 4.2)',
      threshold: 'Source-selected',
      models: [
        { model: 'Logistic Regression', f1: 0.2960, ap: 0.2436 },
        { model: 'Random Forest', f1: 0.2453, ap: null },
        { model: 'Extra Trees', f1: 0.2488, ap: null },
        { model: 'XGBoost', f1: 0.2568, ap: null }
      ]
    },
    draper25: {
      dataset: 'Draper',
      featureSet: '25 lightweight features',
      protocol: 'Original experiment (Section 4.3)',
      threshold: 'Source-selected',
      models: [
        { model: 'Random Forest', f1: 0.4554, ap: null },
        { model: 'Extra Trees', f1: 0.4636, ap: null },
        { model: 'XGBoost', f1: 0.3249, ap: null },
        { model: 'Logistic Regression', f1: 0.3943, ap: null }
      ]
    },
    lrTransferOriginal: [
      { direction: 'Draper → Big-Vul', f1: 0.2811, relativeLoss: '5.0%' },
      { direction: 'Big-Vul → Draper', f1: 0.2404, relativeLoss: '39.0%' }
    ],
    bigvulLrCveInterval: '0.192–0.431'
  },

  resultsBoundsfeatTransfer: {
    bigvulToDraper: {
      direction: 'Big-Vul → Draper',
      model: 'Logistic Regression',
      featureSet: 'BoundsFeat',
      sourceThresholdF1: 0.3032,
      targetCalibratedF1: 0.3492
    },
    draperToBigvul: {
      direction: 'Draper → Big-Vul',
      model: 'Logistic Regression',
      featureSet: 'BoundsFeat',
      sourceThresholdF1: 0.2205,
      targetCalibratedF1: 0.2277
    }
  },

  resultsUnified: {
    bigvul25Lr: {
      dataset: 'Big-Vul',
      featureSet: '25 features',
      model: 'Logistic Regression',
      f1: 0.2622,
      ap: 0.2064,
      protocol: 'Unified re-evaluation (Section 4.8)'
    },
    draper25Et: {
      dataset: 'Draper',
      featureSet: '25 features',
      model: 'Extra Trees',
      f1: 0.4536,
      ap: 0.3441,
      protocol: 'Unified re-evaluation (Section 4.8)'
    },
    draper25b13Xgb: {
      dataset: 'Draper',
      featureSet: '25 + B13 features',
      model: 'XGBoost',
      f1: 0.4775,
      ap: 0.3558,
      protocol: 'Unified re-evaluation (Section 4.8)'
    },
    bigvul25b13Lr: {
      dataset: 'Big-Vul',
      featureSet: '25 + B13 features',
      model: 'Logistic Regression',
      f1: 0.2619,
      ap: 0.2125,
      protocol: 'Unified re-evaluation (Section 4.8)'
    },
    boundsfeatOnlyBigvulLr: {
      dataset: 'Big-Vul',
      featureSet: 'BoundsFeat only',
      model: 'Logistic Regression',
      f1: 0.2242,
      ap: 0.1415,
      protocol: 'Unified re-evaluation (Section 4.8)'
    },
    boundsfeatOnlyDraperXgb: {
      dataset: 'Draper',
      featureSet: 'BoundsFeat only',
      model: 'XGBoost',
      f1: 0.4088,
      ap: 0.2622,
      protocol: 'Unified re-evaluation (Section 4.8)'
    },
    draperB13Improvements: {
      'Logistic Regression': '+0.0341',
      'Extra Trees': '+0.0233',
      'XGBoost': '+0.0250'
    }
  },
  resultsCodebert: {
    bigvul: {
      dataset: 'Big-Vul',
      f1: 0.6266,
      ap: 0.6674,
      precision: 0.6684,
      recall: 0.5896,
      f1Interval: '0.491–0.780',
      apInterval: '0.536–0.832',
      protocol: 'In-domain (Section 4.8 / CodeBERT evaluation)'
    },
    draper: {
      dataset: 'Draper',
      f1: 0.5144,
      ap: 0.4012,
      precision: 0.4148,
      recall: 0.6771,
      protocol: 'In-domain, 50,000-function subset (5% of training set), 3 epochs, 1 T4 GPU, 384 token limit'
    },
    transferBigvulToDraper: {
      direction: 'Big-Vul → Draper',
      sourceThresholdF1: 0.030,
      targetCalibratedF1: 0.110,
      ap: 0.0546,
      protocol: 'Cross-dataset transfer'
    },
    notes: [
      'CodeBERT performs strongly in-domain on Big-Vul.',
      'Performance drops considerably on cross-dataset transfer.',
      'Draper in-domain performance is only moderately above the best feature-based model.',
      'Draper → Big-Vul CodeBERT transfer was not evaluated.',
      'No PrimeVul evaluation was performed.',
      'CodeBERT was trained once per dataset (no multiple-seed stability).'
    ]
  },

  crossDataset: [
    {
      source: 'Big-Vul',
      target: 'Draper VDISC',
      model: 'Logistic Regression',
      featureSet: '25 lightweight features',
      sourceThresholdF1: 0.2404,
      targetCalibratedF1: null,
      ap: null,
      relativeLoss: '39.0%',
      inDomainReference: 'Big-Vul LR F1 = 0.2960 (original)',
      protocol: 'Original experiment'
    },
    {
      source: 'Draper VDISC',
      target: 'Big-Vul',
      model: 'Logistic Regression',
      featureSet: '25 lightweight features',
      sourceThresholdF1: 0.2811,
      targetCalibratedF1: null,
      ap: null,
      relativeLoss: '5.0%',
      inDomainReference: 'Draper LR F1 = 0.3943 (original)',
      protocol: 'Original experiment'
    },
    {
      source: 'Big-Vul',
      target: 'Draper VDISC',
      model: 'Logistic Regression',
      featureSet: 'BoundsFeat',
      sourceThresholdF1: 0.3032,
      targetCalibratedF1: 0.3492,
      ap: null,
      relativeLoss: null,
      inDomainReference: 'N/A (BoundsFeat transfer experiment)',
      protocol: 'BoundsFeat transfer experiment'
    },
    {
      source: 'Draper VDISC',
      target: 'Big-Vul',
      model: 'Logistic Regression',
      featureSet: 'BoundsFeat',
      sourceThresholdF1: 0.2205,
      targetCalibratedF1: 0.2277,
      ap: null,
      relativeLoss: null,
      inDomainReference: 'N/A (BoundsFeat transfer experiment)',
      protocol: 'BoundsFeat transfer experiment'
    },
    {
      source: 'Big-Vul',
      target: 'Draper VDISC',
      model: 'CodeBERT',
      featureSet: 'CodeBERT embeddings',
      sourceThresholdF1: 0.030,
      targetCalibratedF1: 0.110,
      ap: 0.0546,
      relativeLoss: null,
      inDomainReference: 'Big-Vul CodeBERT F1 = 0.6266',
      protocol: 'CodeBERT transfer'
    }
  ],

  researchQuestions: [
    {
      id: 'RQ1',
      question: 'Does the Juliet benchmark measure real vulnerability detection, or can it be solved by learning construction artefacts?',
      topic: 'Juliet benchmark validity and benchmark shortcuts',
      resultsSection: 'Section 4.1 — Juliet: what does the benchmark measure?'
    },
    {
      id: 'RQ2',
      question: 'How well do lightweight structural and API-count features detect buffer overflows in-domain on Big-Vul and Draper VDISC?',
      topic: 'In-domain performance of lightweight features on Big-Vul and Draper VDISC',
      resultsSection: 'Sections 4.2 and 4.3 — Big-Vul and Draper in-domain performance'
    },
    {
      id: 'RQ3',
      question: 'Can models trained on one dataset transfer to another, in both directions?',
      topic: 'Cross-dataset transfer in both directions',
      resultsSection: 'Section 4.4 — Cross-dataset transfer'
    },
    {
      id: 'RQ4',
      question: 'Why is cross-dataset transfer asymmetric between Big-Vul and Draper VDISC?',
      topic: 'Reasons behind asymmetric transfer',
      resultsSection: 'Section 4.5 — Why is transfer asymmetric?'
    },
    {
      id: 'RQ5',
      question: 'What patterns appear in misclassified functions, and how does function-level label ambiguity affect results?',
      topic: 'Misclassified functions and function-level label ambiguity',
      resultsSection: 'Section 4.6 — Error analysis and label ambiguity'
    },
    {
      id: 'RQ6',
      question: 'Do bounds-aware features reduce cross-dataset transfer loss?',
      topic: 'Bounds-aware features and transfer performance',
      resultsSection: 'Section 4.7 — BoundsFeat: do bounds-aware features reduce the transfer loss?'
    },
    {
      id: 'RQ7',
      question: 'How does CodeBERT compare with lightweight feature-based representations?',
      topic: 'Comparison between CodeBERT and lightweight representations',
      resultsSection: 'Section 4.8 — Unified re-evaluation on one split'
    }
  ],

  contributions: [
    'Empirical evaluation of lightweight structural features for buffer overflow detection across three datasets.',
    'Group-aware cross-dataset evaluation revealing asymmetric transfer behaviour.',
    'BoundsFeat: 16 bounds-aware syntactic features (13 retained as B13) for vulnerability detection.',
    'Comparison between lightweight features and fine-tuned CodeBERT.',
    'Unified re-evaluation protocol ensuring consistent experimental conditions.',
    'Error analysis identifying function-level label ambiguity and misclassification patterns.'
  ],

  limitations: [
    'Big-Vul and Draper have different label sources (CVE-based vs static-analysis-based).',
    'Function-level labels can be ambiguous.',
    'The 25-feature extractor and unified re-implementation differ.',
    'Results from different protocols must not be mixed.',
    'CodeBERT transfer was only evaluated Big-Vul → Draper (not Draper → Big-Vul).',
    'No PrimeVul evaluation was performed.',
    'CodeBERT was trained once per dataset (no multiple-seed stability).',
    'BoundsFeat is syntactic, not full semantic analysis or data-flow analysis.',
    'Uncertainty differs by transfer stage: earlier LR/S1 transfers are single-run; BoundsFeat transfers use five-seed means; unified transfers use three-seed means with intervals for selected configurations.'
  ]
};
