import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import Header from '../components/Header.jsx';
import SiteFooter from '../components/SiteFooter.jsx';
import logo from '../assets/images/Brand-LOGO.webp';
import './evidence-page.css';

const TabbyChatWidget = lazy(() => import('../components/TabbyChatWidget.jsx'));

const HERO_STATS = [
  ['87%', 'bloating reduction · T3B Club'],
  ['9/10', 'calmer digestion by week 2'],
  ['70%+', 'continue past month 1'],
  ['100%', 'satisfaction · all cohorts'],
  ['+74%', 'stool butyrate · GTB arm · RCT'],
];

const TRIAL_ROWS = [
  ['Trial registration', 'CTRI/2025/09/094597'],
  ['Type', 'Randomised, double-blinded RCT'],
  ['N', 'Registered, 45-day protocol'],
  ['Result', '+74% stool butyrate, GTB arm'],
  ['Limits', 'No placebo arm, disclosed'],
];

const FILTERS = ['All', 'Digestion', 'Energy', 'Gut-Brain', 'Skin', "Women's health"];

const PATIENTS = [
  {
    id: 'aravind',
    initials: 'A',
    name: 'Aravind',
    summaryTitle: 'Aravind, Gas, Bloating & Gut-Brain',
    shortMeta: '46 · Male · 4 weeks',
    fullMeta: '46 · Male · 4 weeks · no dietary changes',
    tags: ['Gas & bloating', 'Nausea', 'Fatigue'],
    categories: ['Digestion', 'Energy', 'Gut-Brain'],
    cardMetrics: [
      ['44%', 'Gas ↓'],
      ['42%', 'Nausea ↓'],
      ['33%', 'Bloating ↓'],
    ],
    quote:
      '"Strongest improvements in upper GI, particularly gas, nausea, and bloating, indicating reduced fermentation and improved digestive efficiency."',
    detailHighlights: [
      ['44%', 'Gas / Burping (9→5)'],
      ['42%', 'Nausea (7→4)'],
      ['33%', 'Bloating (9→6)'],
    ],
    symptoms: [
      ['Gas / Burping', '9', '5', '44%'],
      ['Nausea', '7', '4', '42%'],
      ['Cold Sensitivity', '7', '4', '42%'],
      ['Bloating', '9', '6', '33%'],
      ['Fatigue', '7', '5', '28%'],
      ['Abdominal Pain', '8', '6', '25%'],
    ],
    takeaway:
      'Most useful for individuals with high baseline upper GI distress combined with secondary gut-brain symptoms, especially when lifestyle modification is limited.',
    limits: 'Single participant · self-reported · no biomarker validation · no dietary control',
  },
  {
    id: 'subashan',
    initials: 'S',
    name: 'Subashan',
    summaryTitle: 'Subashan, Bloating & Energy on High-Protein Diet',
    shortMeta: '21 · Male · 3 weeks',
    fullMeta: '21 · Male · 3 weeks · high-protein diet',
    tags: ['High-protein diet', 'Bloating', 'Energy'],
    categories: ['Digestion', 'Energy'],
    cardMetrics: [
      ['~100%', 'Energy ↑'],
      ['Gone', 'Bloating'],
      ['Better', 'Bowel'],
    ],
    quote:
      '"Resolution of bloating suggests improved digestive processing. The substantial increase in perceived energy is likely secondary to improved digestion and nutrient assimilation."',
    detailHighlights: [
      ['~100%', 'Energy (5→~10)'],
      ['Resolved', 'Persistent bloating'],
      ['Better', 'Bowel evacuation'],
    ],
    symptoms: null,
    takeaway:
      'Most useful for individuals on high-protein diets who experience bloating, incomplete bowel movements, and associated fatigue.',
    limits: 'Single participant · partial qualitative data · 3-week duration',
  },
  {
    id: 'alex',
    initials: 'Al',
    name: 'Alex',
    summaryTitle: 'Alex, Gas, Urgency & Gut-Brain',
    shortMeta: '40 · Male · 1 month',
    fullMeta: '40 · Male · 1 month · no changes',
    tags: ['Gas & urgency', 'Anxiety', 'Sleep'],
    categories: ['Digestion', 'Gut-Brain'],
    cardMetrics: [
      ['100%', 'Pain gone'],
      ['100%', 'Urgency gone'],
      ['71%', 'Gas ↓'],
    ],
    quote:
      '"Resolution of abdominal pain and urgency, combined with strong reduction in gas. Mood, anxiety and sleep improvements consistent with secondary gut-brain axis effects."',
    detailHighlights: [
      ['100%', 'Stomach pain (4→0)'],
      ['100%', 'Urgency (4→0)'],
      ['71%', 'Gas (7→2)'],
    ],
    symptoms: [
      ['Stomach Pain', '4', '0', '100%'],
      ['Urgency', '4', '0', '100%'],
      ['Gas / Burping', '7', '2', '71%'],
      ['Mood Irritability', '4', '1', '75%'],
      ['Anxiety', '5', '2', '60%'],
      ['Incomplete Evacuation', '6', '2', '67%'],
    ],
    takeaway:
      'Most useful for moderate digestive dysfunction with gas, bowel irregularity, urgency, and associated mood and sleep disturbances.',
    limits: 'Single participant · self-reported · no biomarker validation',
  },
  {
    id: 'deepan',
    initials: 'D',
    name: 'Deepan',
    summaryTitle: 'Deepan, Urgency, Cravings & Multi-System',
    shortMeta: '20 · Male · 3 weeks',
    fullMeta: '20 · Male · 3 weeks · guided lifestyle protocol',
    tags: ['Urgency', 'Sugar cravings', 'Acne'],
    categories: ['Digestion', 'Skin'],
    cardMetrics: [
      ['57%', 'Cravings ↓'],
      ['50%', 'Gas ↓'],
      ['Better', 'Urgency'],
    ],
    quote:
      '"The significant drop in sugar cravings points toward modulation of gut-derived appetite signaling. Acne improvement aligns with gut-skin pathway effects."',
    detailHighlights: [
      ['57%', 'Sugar Cravings (7→3)'],
      ['50%', 'Gas (4→2)'],
      ['Better', 'Bowel urgency'],
    ],
    symptoms: null,
    takeaway:
      'Useful for moderate gut instability with urgency, cravings, and digestion-linked emotional disturbance, especially with structured lifestyle guidance.',
    limits: 'Single participant · combined intervention · partial qualitative data',
  },
  {
    id: 'chakradhar',
    initials: 'C',
    name: 'Chakradhar',
    summaryTitle: 'Chakradhar, Brain Fog, Oral Health & Fatigue',
    shortMeta: '25 · Male · 30 days',
    fullMeta: '25 · Male · 30 days · no changes',
    tags: ['Brain fog', 'Bad breath', 'Fatigue'],
    categories: ['Digestion', 'Energy', 'Gut-Brain'],
    cardMetrics: [
      ['75%', 'Oral health'],
      ['67%', 'Fatigue ↓'],
      ['60%', 'Brain fog ↓'],
    ],
    quote:
      '"Substantial reduction in bad breath may indicate favorable changes within the oral-gut microbial environment. Complete resolution of bloating, gas, and incomplete evacuation."',
    detailHighlights: [
      ['75%', 'Bad Breath (8→2)'],
      ['67%', 'Fatigue (6→2)'],
      ['60%', 'Brain Fog (5→2)'],
    ],
    symptoms: [
      ['Bad Breath / Coated Tongue', '8', '2', '75%'],
      ['Fatigue After Rest', '6', '2', '67%'],
      ['Brain Fog', '5', '2', '60%'],
      ['Stomach Aches', '5', '0', '100%'],
      ['Incomplete Evacuation', '5', '0', '100%'],
    ],
    takeaway:
      'Particularly beneficial for mild-to-moderate digestive symptoms, incomplete bowel evacuation, fatigue, brain fog, and oral health concerns.',
    limits: 'Single participant · self-reported · no dietary controls',
  },
  {
    id: 'karthikayan',
    initials: 'K',
    name: 'Karthikayan',
    summaryTitle: 'Karthikayan, Severe Bloating, Cravings & Acne',
    shortMeta: '30 · Male · 30 days',
    fullMeta: '30 · Male · 30 days · no changes · ~90% compliance',
    tags: ['Bloating', 'Cravings', 'Acne'],
    categories: ['Digestion', 'Gut-Brain', 'Skin'],
    cardMetrics: [
      ['100%', 'Cravings gone'],
      ['90%', 'Bloating ↓'],
      ['80%', 'Mood ↑'],
    ],
    quote:
      '"Complete resolution of sugar cravings. Bloating improved from 10/10 to 1/10, one of the most substantial improvements observed in any case."',
    detailHighlights: [
      ['100%', 'Sugar Cravings (10→0)'],
      ['90%', 'Bloating (10→1)'],
      ['80%', 'Mood (5→1)'],
    ],
    symptoms: null,
    takeaway:
      'Broad systemic impact, digestive comfort, food tolerance, sugar cravings, mood, cognitive clarity, and skin health, without dietary changes.',
    limits: 'Single participant · self-reported · ~90% compliance · no weekly tracking',
  },
  {
    id: 'shweta',
    initials: 'Sw',
    name: 'Shweta',
    summaryTitle: 'Shweta, Constipation, Headaches & Mood',
    shortMeta: '36 · Female · 30 days',
    fullMeta: '36 · Female · 30 days · no changes',
    tags: ['Constipation', 'Headaches', 'Mood'],
    categories: ['Digestion', 'Energy', 'Gut-Brain'],
    cardMetrics: [
      ['80%', 'Irritability ↓'],
      ['80%', 'Fatigue ↓'],
      ['63%', 'Constipation ↓'],
    ],
    quote:
      '"Fasting, which had previously triggered severe headaches, was no longer associated with headache episodes during supplementation. A particularly noteworthy observation."',
    detailHighlights: [
      ['80%', 'Irritability (10→2)'],
      ['80%', 'Fatigue (5→1)'],
      ['63%', 'Constipation (8→3)'],
    ],
    symptoms: null,
    takeaway:
      'May benefit individuals experiencing constipation, gut-associated fatigue, irritability, and fasting-related headaches.',
    limits: 'Single participant · self-reported · causality cannot be established',
  },
  {
    id: 'nimesh',
    initials: 'N',
    name: 'Nimesh',
    summaryTitle: 'Nimesh, Bloating, Mood & Gut-Brain',
    shortMeta: '35 · Male · 30 days',
    fullMeta: '35 · Male · 30 days · high-protein diet (~100 g/day) · no lifestyle changes',
    tags: ['Bloating', 'High-protein diet', 'Mood'],
    categories: ['Digestion', 'Energy', 'Gut-Brain'],
    cardMetrics: [
      ['100%', 'Bloating gone'],
      ['100%', 'Mood ↑'],
      ['67%', 'Fatigue ↓'],
    ],
    quote:
      '"Complete resolution of bloating and mood-related symptoms, with independent confirmation of improved mood by his partner."',
    detailHighlights: [
      ['100%', 'Bloating (4→0)'],
      ['100%', 'Mood / Irritability (3→0)'],
      ['67%', 'Fatigue After Rest (3→1)'],
    ],
    symptoms: [
      ['Mood Changes / Irritability', '3', '0', '100%'],
      ['Bloating', '4', '0', '100%'],
      ['Anxiety / Low Mood', '5', '2', '60%'],
      ['Feeling Tired After Rest', '3', '1', '67%'],
      ['Brain Fog', '6', '4', '33%'],
      ['Incomplete Evacuation', '6', '4', '33%'],
      ['Gas', '4', '4', 'No Change'],
    ],
    takeaway:
      'May benefit individuals with bloating, incomplete evacuation, and gut-related mood or cognitive symptoms, including those on high-protein diets.',
    limits: 'Single participant · self-reported · no biomarker validation · no dietary control',
  },
  {
    id: 'shreya',
    initials: 'Sj',
    name: 'Shreya',
    summaryTitle: 'Shreya, Gas, Headaches & Bowel Regularity',
    shortMeta: '31 · Female · 30 days',
    fullMeta: '31 · Female · 30 days · no dietary or lifestyle changes',
    tags: ['Gas & bloating', 'Headaches', 'Constipation'],
    categories: ['Digestion', 'Gut-Brain'],
    cardMetrics: [
      ['80%', 'Gas ↓'],
      ['75%', 'Headaches ↓'],
      ['67%', 'Bloating ↓'],
    ],
    quote:
      '"Bowel movements became regular in the morning, with marked reductions in headaches, gas, bloating, and stress intolerance."',
    detailHighlights: [
      ['80%', 'Gas / Burping (5→1)'],
      ['75%', 'Headaches / Migraines (8→2)'],
      ['67%', 'Bloating (6→2)'],
    ],
    symptoms: [
      ['Headaches / Migraines', '8', '2', '75%'],
      ['Stress Handling Difficulty', '7', '3', '57%'],
      ['Gas / Burping', '5', '1', '80%'],
      ['Bloating', '6', '2', '67%'],
      ['Anxiety / Low Mood', '6', '3', '50%'],
      ['Brain Fog', '7', '4', '43%'],
      ['Incomplete Evacuation', '8', '4', '50%'],
      ['Bad Breath / Coated Tongue', '4', '2', '50%'],
    ],
    takeaway:
      'May benefit individuals experiencing constipation, bloating, headaches, and gut-related mood or stress symptoms.',
    limits: 'Single participant · self-reported · no biomarker validation · no dietary control',
  },
  {
    id: 'prakriti',
    initials: 'Py',
    name: 'Dr. Prakriti',
    summaryTitle: 'Dr. Prakriti, Brain Fog, Fatigue & Gut-Brain',
    shortMeta: '24 · Female · 30 days',
    fullMeta: '24 · Female · 30 days · MBBS intern · no lifestyle changes',
    tags: ['Brain fog', 'Fatigue', 'Sugar cravings'],
    categories: ['Digestion', 'Energy', 'Gut-Brain'],
    cardMetrics: [
      ['100%', 'Brain fog gone'],
      ['100%', 'Gas gone'],
      ['100%', 'Mood ↑'],
    ],
    quote:
      '"Complete resolution of brain fog, gas, and digestion-related mood changes, with friends noting she appeared noticeably calmer and happier."',
    detailHighlights: [
      ['100%', 'Brain Fog (6→0)'],
      ['100%', 'Gas / Burping (4→0)'],
      ['100%', 'Mood / Irritability (5→0)'],
    ],
    symptoms: [
      ['Brain Fog', '6', '0', '100%'],
      ['Mood Changes / Irritability', '5', '0', '100%'],
      ['Gas / Burping', '4', '0', '100%'],
      ['Fatigue', '7', '2', '71%'],
      ['Bloating', '4', '1', '75%'],
      ['Sugar Cravings', '9', '3', '67%'],
      ['Stress Handling Difficulty', '5', '2', '60%'],
      ['Bad Breath / Coated Tongue', '3', '1', '67%'],
      ['Headaches / Migraines', '6', '3', '50%'],
      ['Stomach Aches / Cramps', '2', '1', '50%'],
    ],
    takeaway:
      'May provide benefits extending beyond digestive health, with meaningful improvements in energy, cognitive function, cravings, and stress tolerance.',
    limits: 'Single participant · self-reported · no biomarker validation · no dietary control',
  },
  {
    id: 'ruchika',
    initials: 'R',
    name: 'Ruchika',
    summaryTitle: 'Ruchika, Brain Fog, Mood & Digestive Wellbeing',
    shortMeta: '41 · Female · 30 days',
    fullMeta: '41 · Female · 30 days · ~80 g protein/day · concurrent Vitamin D3 & Omega-3',
    tags: ['Brain fog', 'Mood', "Women's health"],
    categories: ['Gut-Brain', "Women's health"],
    cardMetrics: [
      ['20%', 'Low mood ↓'],
      ['17%', 'Brain fog ↓'],
      ['Lighter', 'Menstrual comfort'],
    ],
    quote:
      '"Felt her gut was getting cleaner and metabolism boosted, with no heaviness during menstruation and friends noting she appeared lighter and happier."',
    detailHighlights: [
      ['20%', 'Anxiety / Low Mood (5→4)'],
      ['17%', 'Brain Fog (6→5)'],
      ['Lighter', 'Menstrual comfort'],
    ],
    symptoms: [
      ['Anxiety / Low Mood (Digestion)', '5', '4', '20%'],
      ['Brain Fog', '6', '5', '17%'],
    ],
    takeaway:
      'May contribute to improvements in perceived digestive wellbeing, menstrual comfort, and gut-related mood symptoms, even when score changes are modest.',
    limits:
      'Single participant · self-reported · concurrent Vitamin D3 & Omega-3 · no biomarker validation',
  },
  {
    id: 'kabir',
    initials: 'Km',
    name: 'Kabir',
    summaryTitle: 'Kabir, Bloating, Gas & Fatigue',
    shortMeta: '23 · Male · 30 days',
    fullMeta: '23 · Male · 30 days · frequent outside food · no lifestyle changes',
    tags: ['Bloating', 'Gas & burping', 'Outside food'],
    categories: ['Digestion', 'Energy'],
    cardMetrics: [
      ['40%', 'Bloating ↓'],
      ['40%', 'Gas ↓'],
      ['Better', 'Energy'],
    ],
    quote:
      '"Moderate improvements in bloating, gas, and perceived energy levels despite continuing to consume predominantly outside food."',
    detailHighlights: [
      ['40%', 'Bloating (10→6)'],
      ['40%', 'Gas / Burping (10→6)'],
      ['Better', 'Energy (qualitative)'],
    ],
    symptoms: [
      ['Bloating', '10', '6', '40%'],
      ['Gas / Burping', '10', '6', '40%'],
      ['Fatigue', 'Reported', 'Improved', 'Qualitative'],
    ],
    takeaway:
      'May help reduce digestive discomfort and improve perceived energy levels in individuals who frequently consume outside food, even without dietary changes.',
    limits: 'Single participant · self-reported · no biomarker validation · no dietary control',
  },
  {
    id: 'manish',
    initials: 'M',
    name: 'Manish',
    summaryTitle: 'Manish, Bloating, Cravings & High-Protein Diet',
    shortMeta: 'Male · 30 days · High-protein diet',
    fullMeta: 'Male · 30 days · 80–100 g protein/day · no lifestyle changes',
    tags: ['Bloating', 'Sugar cravings', 'Skin'],
    categories: ['Digestion', 'Skin'],
    cardMetrics: [
      ['100%', 'Bloating gone'],
      ['89%', 'Cravings ↓'],
      ['86%', 'Gas ↓'],
    ],
    quote:
      '"Complete resolution of bloating and constipation, with marked reductions in sugar cravings, gas, and mood disturbances while maintaining a high-protein diet."',
    detailHighlights: [
      ['100%', 'Bloating (6→0)'],
      ['89%', 'Sugar Cravings (9→1)'],
      ['86%', 'Gas / Burping (7→1)'],
    ],
    symptoms: [
      ['Bloating', '6', '0', '100%'],
      ['Sugar / Refined Carb Cravings', '9', '1', '89%'],
      ['Mood Changes / Irritability', '7', '1', '86%'],
      ['Gas / Burping', '7', '1', '86%'],
    ],
    takeaway:
      'May provide comprehensive digestive support for individuals on higher-protein diets, with benefits extending to cravings, mood, bowel regularity, and perceived skin health.',
    limits: 'Single participant · self-reported · no biomarker validation · no dietary control',
  },
  {
    id: 'ashita',
    initials: 'As',
    name: 'Ashita',
    summaryTitle: 'Ashita, Bloating, Energy, Sleep & Gut-Brain',
    shortMeta: '26 · Female · 500 mg',
    fullMeta: '26 · Female · 500 mg · concurrent gym, clean diet, Vitamin D & Calcium',
    tags: ['Bloating', 'Fatigue', 'Sleep'],
    categories: ['Digestion', 'Energy', 'Gut-Brain', 'Skin'],
    cardMetrics: [
      ['100%', 'Bloating gone'],
      ['80%', 'Mood ↑'],
      ['71%', 'Fatigue ↓'],
    ],
    quote:
      '"Complete resolution of bloating alongside substantial reductions in fatigue, brain fog, gas, and difficulty falling asleep during postbiotic use with lifestyle changes."',
    detailHighlights: [
      ['100%', 'Bloating (7→0)'],
      ['80%', 'Mood / Irritability (5→1)'],
      ['71%', 'Fatigue & Sleep (7→2)'],
    ],
    symptoms: [
      ['Bloating', '7', '0', '100%'],
      ['Mood Changes / Irritability', '5', '1', '80%'],
      ['Headaches', '4', '1', '75%'],
      ['Gas / Burping', '7', '2', '71%'],
      ['Fatigue', '7', '2', '71%'],
      ['Brain Fog', '7', '2', '71%'],
      ['Difficulty Falling Asleep', '7', '2', '71%'],
      ['Sugar Cravings', '8', '3', '63%'],
      ['Incomplete Evacuation', '8', '4', '50%'],
      ['Acne', '6', '3', '50%'],
      ['Anxiety / Low Mood', '7', '4', '43%'],
    ],
    takeaway:
      'Broad improvements across digestive, cognitive, emotional, sleep, and skin domains observed during postbiotic use alongside exercise and cleaner eating.',
    limits:
      'Single participant · self-reported · concurrent gym, clean diet, Vitamin D & Calcium · association, not causation',
  },
  {
    id: 'divya',
    initials: 'Dc',
    name: 'Divya',
    summaryTitle: 'Divya, Bowel Evacuation, Food Tolerance & Energy',
    shortMeta: 'Female · Postbiotic',
    fullMeta: 'Female · Postbiotic · self-reported outcomes',
    tags: ['Gas & burping', 'Incomplete evacuation', 'Energy'],
    categories: ['Digestion', 'Energy'],
    cardMetrics: [
      ['100%', 'Gas gone'],
      ['71%', 'Evacuation ↑'],
      ['71%', 'Fatigue ↓'],
    ],
    quote:
      '"Complete resolution of gas and burping, substantial improvement in bowel emptying and energy, plus reduced burning after spicy meals."',
    detailHighlights: [
      ['100%', 'Gas / Burping (2→0)'],
      ['71%', 'Incomplete Evacuation (7→2)'],
      ['71%', 'Fatigue / Low Energy (7→2)'],
    ],
    symptoms: [
      ['Gas / Burping', '2', '0', '100%'],
      ['Incomplete Evacuation', '7', '2', '71%'],
      ['Fatigue / Low Energy', '7', '2', '71%'],
      ['Constipation with Regular Foods', '6', '4', '33%'],
      ['Bad Breath', '6', '4', '33%'],
    ],
    takeaway:
      'Meaningful improvements across digestive function, bowel evacuation, food tolerance, oral symptoms, and perceived energy.',
    limits:
      'Single participant · self-reported · duration/dosage not provided · no biomarker validation',
  },
  {
    id: 'sahana',
    initials: 'Sa',
    name: 'Sahana',
    summaryTitle: 'Sahana, Cravings, Evacuation, Nausea & Gut-Brain',
    shortMeta: '31 · Female · Postbiotic',
    fullMeta: '31 · Female · Postbiotic · self-reported outcomes',
    tags: ['Sugar cravings', 'Evacuation', 'Nausea'],
    categories: ['Digestion', 'Energy', 'Gut-Brain'],
    cardMetrics: [
      ['89%', 'Cravings ↓'],
      ['7→0', 'Evacuation'],
      ['7→0', 'Nausea'],
    ],
    quote:
      '"Complete resolution of incomplete evacuation, post-meal nausea, and headaches alongside marked reductions in sugar cravings, bloating, and fatigue."',
    detailHighlights: [
      ['89%', 'Sugar Cravings (9→1)'],
      ['7→0', 'Incomplete Evacuation'],
      ['7→0', 'Post-Meal Nausea'],
    ],
    symptoms: [
      ['Headaches / Migraines', '8', '0', '100%'],
      ['Incomplete Evacuation', '7', '0', '100%'],
      ['Post-Meal Nausea', '7', '0', '100%'],
      ['Cold Hands / Feet', '6', '0', '100%'],
      ['Stomach Aches / Cramps', '4', '0', '100%'],
      ['Sugar Cravings', '9', '1', '89%'],
      ['Bloating', '7', '1', '86%'],
      ['Stress Handling Difficulty', '7', '1', '86%'],
      ['Gas / Burping', '6', '1', '83%'],
      ['Low Mood with Digestive Issues', '9', '2', '78%'],
      ['Brain Fog', '8', '2', '75%'],
      ['Fatigue', '8', '3', '63%'],
    ],
    takeaway:
      'Illustrates how improvements in digestive and bowel comfort may coincide with broader changes in energy, cognitive clarity, cravings, mood, and perceived wellbeing.',
    limits:
      'Single participant · self-reported · duration/dosage not provided · no biomarker validation',
  },
  {
    id: 'varshita',
    initials: 'V',
    name: 'Varshita',
    summaryTitle: 'Varshita, Stomach Cramps, Constipation & Sleep',
    shortMeta: '24 · Female · Postbiotic',
    fullMeta: '24 · Female · Postbiotic · self-reported outcomes',
    tags: ['Stomach cramps', 'Constipation', 'Sleep'],
    categories: ['Digestion', 'Gut-Brain', 'Skin'],
    cardMetrics: [
      ['100%', 'Cramps gone'],
      ['63%', 'Sleep ↑'],
      ['Better', 'Constipation'],
    ],
    quote:
      '"Complete resolution of stomach aches and cramps (7/10 → 0/10) with drastic improvement in severe constipation, better sleep initiation, and clearer skin."',
    detailHighlights: [
      ['100%', 'Stomach Aches / Cramps (7→0)'],
      ['63%', 'Trouble Falling Asleep (8→3)'],
      ['Better', 'Severe Constipation'],
    ],
    symptoms: [
      ['Stomach Aches / Cramps', '7', '0', '100%'],
      ['Trouble Falling Asleep', '8', '3', '63%'],
      ['Sugar Cravings', '7', '5', '29%'],
      ['Brain Fog', '8', '6', '25%'],
    ],
    takeaway:
      'Broad participant-reported improvement spanning digestive comfort, bowel function, sleep initiation, cognitive clarity, cravings, and skin.',
    limits:
      'Single participant · self-reported · duration/dosage not provided · no biomarker validation',
  },
];

const COMPARISON_ROWS = [
  [
    'How it works',
    'Delivers butyrate directly to gut cells, no colonisation needed · Direct',
    'Live bacteria must survive, colonise, then produce metabolites · Indirect',
  ],
  [
    'Survives stomach acid?',
    'Microencapsulation shields GTB through the stomach · Protected',
    '60-90% of live bacteria die before reaching the gut · Lost',
  ],
  [
    'Time to results',
    'Days from first dose · Faster',
    'Weeks to colonise · Slower',
  ],
  [
    'Consistency',
    'Fixed molecule, fixed dose, predictable mechanism · Measurable',
    'Variable, depends on gut flora and bacterial survival · Unpredictable',
  ],
  [
    'Bloating risk',
    'Zero, postbiotics don\'t ferment · No bloat',
    'Bacteria ferment in gut, causing gas · Gas risk',
  ],
  [
    'Refrigeration?',
    'Shelf-stable at room temperature · Stable',
    'Often yes, cold chain required · Fragile',
  ],
  [
    'Mechanisms',
    'TNF-alpha + tight junctions + GLP-1 · 3 pathways',
    'Depends on which strains survive · Indirect',
  ],
];

const OVERVIEW_ITEMS = [
  [
    'Study type & methodology',
    'CTRI-registered clinical trial (CTRI/2025/09/094597), retrospective single-centre case series, and self-reported cohort tracking.',
  ],
  [
    'Population & sample size',
    'Adults in India experiencing digestive symptoms, including 5 adults in the 12-week IBS case series (IBS-D, IBS-C, IBS-M) and 300+ T3B Club cohort members.',
  ],
  [
    'Measured outcomes',
    'IBS Severity Scoring System (IBS-SSS), Bristol Stool Form Scale (BSFS), symptom frequency, rescue-medication use, and adherence.',
  ],
  [
    'Observed results',
    'In the 12-week retrospective case series, mean IBS-SSS declined by 51.8% (from 305.4 at baseline to 147.0 at week 12) with 94.0% mean capsule adherence.',
  ],
];

export default function EvidencePage() {
  const [activeFilter, setActiveFilter] = useState('All');
  const [openCaseId, setOpenCaseId] = useState('aravind');

  useEffect(() => {
    const prev = document.title;
    document.title = 'Real World Evidence | Third Biome';
    window.scrollTo(0, 0);
    return () => {
      document.title = prev;
    };
  }, []);

  const filteredPatients = useMemo(() => {
    if (activeFilter === 'All') return PATIENTS;
    return PATIENTS.filter((p) => p.categories.includes(activeFilter));
  }, [activeFilter]);

  const handleViewFullCase = (id) => {
    setOpenCaseId(id);
    const el = document.getElementById(`case-${id}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <div className="evidence-page">
      <Header />
      <main id="evidence-top">
        {/* ── Hero ── */}
        <section className="ev-hero">
          <div className="ev-shell">
            <div className="ev-hero-top">
              <p className="ev-kicker">The numbers, honestly</p>
              <h1>
                Real world <em>evidence.</em>
              </h1>
              <p className="ev-hero-lead">
                Every stat we publish, with its source and its limits. Not a marketing deck, a
                stewardship record.
              </p>
              <a
                href="/scientific-publications"
                className="ev-btn-primary"
              >
                Scientific Publications →
              </a>
            </div>
            <div className="ev-stat-strip">
              {HERO_STATS.map(([num, label]) => (
                <div className="ev-stat-pill" key={num + label}>
                  <strong>{num}</strong>
                  <span>{label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Clinical Trial ── */}
        <section className="ev-section">
          <div className="ev-shell">
            <div className="ev-trial-grid">
              <div>
                <p className="ev-kicker">The clinical trial</p>
                <h2>CTRI-registered, randomised, double-blinded.</h2>
                <p style={{ fontSize: '16.5px', lineHeight: 1.68, color: 'var(--ev-muted)' }}>
                  Our registered, double-blinded RCT ran for 45 days. The GTB arm raised stool
                  butyrate by 74% and showed significant improvement across digestive, energy, and
                  sleep domains.
                </p>
                <div className="ev-badge-row">
                  <span className="ev-badge">CTRI/2025/09/094597</span>
                  <span className="ev-badge">Registered RCT</span>
                  <span className="ev-badge">45 days</span>
                  <span className="ev-badge">Double-blind</span>
                </div>
              </div>
              <div className="ev-receipt-card">
                {TRIAL_ROWS.map(([k, v]) => (
                  <div className="ev-receipt-row" key={k}>
                    <span>{k}</span>
                    <strong>{v}</strong>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── Case Studies ── */}
        <section className="ev-section ev-section--tinted" id="case-studies">
          <div className="ev-shell">
            <div className="ev-section-head">
              <p className="ev-kicker">Real people · Real results</p>
              <h2>How we helped patients.</h2>
              <p>
                Cases across bloating, brain fog, energy, skin, and constipation, tracked week by
                week, no dietary changes required.
              </p>
              <div className="ev-highlight-chips">
                <span className="ev-highlight-chip">500mg GTB™ daily · no lifestyle changes</span>
                <span className="ev-highlight-chip">6 symptom domains tracked</span>
                <span className="ev-highlight-chip">100% satisfaction across all cases</span>
              </div>
            </div>

            <div className="ev-filter-bar" role="tablist" aria-label="Filter patient cases">
              {FILTERS.map((f) => (
                <button
                  key={f}
                  type="button"
                  role="tab"
                  aria-selected={activeFilter === f}
                  className={`ev-filter-btn${activeFilter === f ? ' is-active' : ''}`}
                  onClick={() => setActiveFilter(f)}
                >
                  {f}
                </button>
              ))}
            </div>

            <div className="ev-patient-grid">
              {filteredPatients.map((p) => (
                <article className="ev-patient-card" key={p.id}>
                  <div>
                    <div className="ev-patient-head">
                      <div className="ev-avatar" aria-hidden="true">
                        {p.initials}
                      </div>
                      <div>
                        <h3>{p.name}</h3>
                        <p>{p.shortMeta}</p>
                      </div>
                    </div>
                    <div className="ev-tags-row" style={{ marginTop: '14px' }}>
                      {p.tags.map((t) => (
                        <span className="ev-tag" key={t}>
                          {t}
                        </span>
                      ))}
                    </div>
                    <div className="ev-metrics-3" style={{ marginTop: '14px' }}>
                      {p.cardMetrics.map(([val, lbl]) => (
                        <div className="ev-metric-box" key={lbl}>
                          <strong>{val}</strong>
                          <span>{lbl}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="ev-card-link"
                    onClick={() => handleViewFullCase(p.id)}
                  >
                    View full case →
                  </button>
                </article>
              ))}
            </div>

            <div className="ev-full-cases">
              <h3 className="ev-full-cases-title">Full patient case records</h3>
              {PATIENTS.map((p) => {
                const isOpen = openCaseId === p.id;
                return (
                  <div
                    className={`ev-case-item${isOpen ? ' is-open' : ''}`}
                    id={`case-${p.id}`}
                    key={p.id}
                  >
                    <button
                      type="button"
                      className="ev-case-trigger"
                      aria-expanded={isOpen}
                      onClick={() => setOpenCaseId(isOpen ? '' : p.id)}
                    >
                      <div className="ev-case-trigger-left">
                        <div className="ev-avatar" aria-hidden="true">
                          {p.initials}
                        </div>
                        <div>
                          <h4>{p.summaryTitle}</h4>
                          <p>{p.fullMeta}</p>
                        </div>
                      </div>
                      <span className="ev-case-plus" aria-hidden="true">
                        {isOpen ? '−' : '+'}
                      </span>
                    </button>
                    {isOpen && (
                      <div className="ev-case-body">
                        <blockquote className="ev-case-quote">{p.quote}</blockquote>
                        <div className="ev-case-highlights">
                          {p.detailHighlights.map(([val, lbl]) => (
                            <div className="ev-case-hl" key={lbl}>
                              <strong>{val}</strong>
                              <span>{lbl}</span>
                            </div>
                          ))}
                        </div>
                        {p.symptoms && (
                          <div className="ev-table-wrap">
                            <table>
                              <thead>
                                <tr>
                                  <th>Symptom</th>
                                  <th>Before</th>
                                  <th>After</th>
                                  <th>%</th>
                                </tr>
                              </thead>
                              <tbody>
                                {p.symptoms.map(([sym, b, a, pct]) => (
                                  <tr key={sym}>
                                    <td>{sym}</td>
                                    <td>{b}</td>
                                    <td>{a}</td>
                                    <td>
                                      <strong>{pct}</strong>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                        <p className="ev-case-takeaway">
                          <strong>Key takeaway:</strong> {p.takeaway}
                        </p>
                        <p className="ev-case-limit">{p.limits}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── Member Outcomes ── */}
        <section className="ev-section">
          <div className="ev-shell">
            <div className="ev-section-head">
              <p className="ev-kicker">Member outcomes · T3B Club stewardship</p>
              <h2>The stats, in full.</h2>
            </div>
            <div className="ev-outcomes-grid">
              <div className="ev-outcome-card">
                <div>
                  <p className="ev-kicker">Energy · 30-day</p>
                  <div className="ev-outcome-num">30%</div>
                  <h3>increase in energy levels</h3>
                  <p>
                    Your gut was draining your energy. We fixed the source. When your gut lining is
                    inflamed, your body diverts immune resources away from energy production.
                    Members reported feeling the shift by week 2.
                  </p>
                </div>
                <div className="ev-outcome-source">T3B Club 30-day tracked response</div>
              </div>

              <div className="ev-outcome-card">
                <div>
                  <p className="ev-kicker">Bloating · Member results</p>
                  <div className="ev-outcome-num">90%</div>
                  <h3>reduction in bloating</h3>
                  <p>
                    The bloat wasn&apos;t about food. It was about your gut lining. GTB™ inhibits
                    TNF-alpha and rebuilds tight junctions. 9 out of 10 members reported visible
                    bloating reduction within 30 days.
                  </p>
                </div>
                <div className="ev-outcome-source">T3B Club 30-day stewardship · weekly tracking</div>
              </div>

              <div className="ev-outcome-card">
                <div>
                  <p className="ev-kicker">Satisfaction</p>
                  <div className="ev-outcome-num">100%</div>
                  <h3>satisfaction rate · all cohorts</h3>
                  <p>
                    100% of T3B Club members said they&apos;d recommend Biome Balance. Across every
                    stewardship cohort, every single member said they would recommend Third Biome to
                    someone they care about.
                  </p>
                </div>
                <div className="ev-outcome-source">T3B Club end-of-month survey · 2025-2026</div>
              </div>

              <div className="ev-outcome-card">
                <div>
                  <p className="ev-kicker">Consumer experience</p>
                  <div className="ev-outcome-num">90%</div>
                  <h3>feel a difference in 30 days</h3>
                  <p>
                    9 in 10 members felt a measurable difference within 30 days across gut comfort,
                    energy, and mental clarity. Because GTB™ bypasses stomach acid and acts directly
                    on gut cells, the timeline is faster than anything they&apos;d tried before.
                  </p>
                </div>
                <div className="ev-outcome-source">T3B Club member survey · Urban India 2025-2026</div>
              </div>

              <div className="ev-outcome-card">
                <div>
                  <p className="ev-kicker">Science · GTB mechanism</p>
                  <div className="ev-outcome-num">+74%</div>
                  <h3>stool butyrate · GTB arm · RCT</h3>
                  <p>
                    More of the right molecule. In exactly the right place. Our CTRI-registered RCT
                    (45 days, double-blinded) showed the GTB arm raised stool butyrate by 74%, the
                    SCFA your colon lining cells run on.
                  </p>
                </div>
                <div className="ev-outcome-source">CTRI/2025/09/094597</div>
              </div>

              <div className="ev-outcome-card">
                <div>
                  <p className="ev-kicker">India&apos;s first</p>
                  <div className="ev-outcome-num">1st</div>
                  <h3>Precision postbiotic ecosystem</h3>
                  <p>
                    India didn&apos;t have a postbiotic brand. We built one, with proprietary
                    technology to prove it. FSSAI-approved. Proprietary GTB technology. Clinically
                    designed.
                  </p>
                </div>
                <div className="ev-mini-stats">
                  <div className="ev-mini-stat">
                    <strong>16</strong>
                    <span>SKUs in pipeline</span>
                  </div>
                  <div className="ev-mini-stat">
                    <strong>1st</strong>
                    <span>postbiotic brand in India</span>
                  </div>
                  <div className="ev-mini-stat">
                    <strong>90%</strong>
                    <span>of serotonin from gut</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Postbiotic vs Probiotic ── */}
        <section className="ev-section ev-section--tinted">
          <div className="ev-shell">
            <div className="ev-section-head">
              <p className="ev-kicker">Postbiotic vs probiotic</p>
              <h2>Why the category is different.</h2>
            </div>
            <div className="ev-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>What matters</th>
                    <th>Thirdbiome GTB™ (Postbiotic)</th>
                    <th>Regular probiotic</th>
                  </tr>
                </thead>
                <tbody>
                  {COMPARISON_ROWS.map(([matter, gtb, prob]) => (
                    <tr key={matter}>
                      <td>
                        <strong>{matter}</strong>
                      </td>
                      <td>{gtb}</td>
                      <td>{prob}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="ev-callout">
              <strong>Bottom line:</strong> Probiotics plant seeds. Postbiotics deliver the harvest,
              directly, measurably. Thirdbiome GTB™ is India&apos;s first precision postbiotic.
              FSSAI approved. Proprietary technology.
            </div>
            <p className="ev-disclosure">
              <strong>Disclosure:</strong> All T3B Club data is self-reported via weekly check-in
              questionnaires, Urban India cohorts 2025-2026. The clinical RCT (CTRI/2025/09/094597)
              had no placebo arm, disclosed. These statements describe ingredient mechanisms and
              have not been evaluated by a regulatory authority to diagnose, treat, cure, or prevent
              any disease.
            </p>
          </div>
        </section>

        {/* ── Study Overview & Limitations ── */}
        <section className="ev-section">
          <div className="ev-shell">
            <div className="ev-section-head">
              <p className="ev-kicker">Clinical &amp; real-world evidence</p>
              <h2>Study overview, methodology &amp; limitations</h2>
              <p>
                Third Biome evaluates microencapsulated glycerol tributyrate (Thirdbiome GTB™)
                across a CTRI-registered clinical trial, a retrospective 12-week IBS case series,
                and real-world T3B Club member cohorts.
              </p>
            </div>
            <div className="ev-overview-grid">
              {OVERVIEW_ITEMS.map(([title, desc]) => (
                <div className="ev-overview-card" key={title}>
                  <h3>{title}</h3>
                  <p>{desc}</p>
                </div>
              ))}
            </div>
            <div className="ev-callout">
              <strong>Evidence limitations:</strong> The CTRI trial had no placebo arm, and the
              5-patient case series was uncontrolled with continued background therapy and no direct
              microbiome or faecal butyrate measurement. Findings are descriptive and
              hypothesis-generating.
            </div>
            <div>
              <a
                href="https://www.doi.org/10.33545/26646439.2026.v8.i2a.34"
                target="_blank"
                rel="noreferrer"
                className="ev-ref-link"
              >
                Original scientific reference: Kumar N. (2026). Retrospective IBS case series on
                microencapsulated glycerol tributyrate. Int. J. Gastroenterol. Res., 8(2), 26–31. →
              </a>
            </div>
          </div>
        </section>

        {/* ── Connected Research ── */}
        <section className="ev-section ev-section--tinted">
          <div className="ev-shell">
            <div className="ev-section-head">
              <p className="ev-kicker">Connected research</p>
              <h2>Connected scientific resources</h2>
            </div>
            <div className="ev-research-grid">
              <a
                className="ev-research-card"
                href="/scientific-publications"
              >
                <div>
                  <h3>Scientific Publications</h3>
                  <p>Read full abstracts, DOIs, and study limitations.</p>
                </div>
                <strong>Read more →</strong>
              </a>
              <a className="ev-research-card" href="/science">
                <div>
                  <h3>Postbiotic Science</h3>
                  <p>Understand how GTB™ delivers butyrate to the colon.</p>
                </div>
                <strong>Read more →</strong>
              </a>
              <a className="ev-research-card" href="/products/biome-balance">
                <div>
                  <h3>Biome Balance</h3>
                  <p>View formulation, pricing, and usage details.</p>
                </div>
                <strong>Read more →</strong>
              </a>
            </div>
          </div>
        </section>

        {/* ── Start your 30 days ── */}
        <section className="ev-section" style={{ borderBottom: 0 }}>
          <div className="ev-shell">
            <div className="ev-cta-box">
              <div>
                <p className="ev-kicker">Start your 30 days</p>
                <h2>
                  The evidence is real.
                  <br />
                  <em>So is the guarantee.</em>
                </h2>
              </div>
              <div className="ev-cta-actions">
                <a href="/products/biome-balance" className="ev-btn-primary">
                  Shop Biome Balance →
                </a>
                <a href="#case-studies" className="ev-btn-secondary">
                  Read case studies
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />

      <Suspense fallback={null}>
        <TabbyChatWidget />
      </Suspense>
    </div>
  );
}
