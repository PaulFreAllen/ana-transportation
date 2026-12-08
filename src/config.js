// Edit these before launch. Empty values are hidden in production.
export const COMPANY = {
  name: 'ANA Transportation Inc.',
  usdot: '4302389',
  mc: '1675753',
  phone: '',    // e.g. '(555) 000-0000'
  email: '',    // e.g. 'hr@yourdomain.com'
  address: '',
  hours: '',    // e.g. 'Mon-Fri 8am-6pm'
}

// Weekly gross figures reflect loads paying $3.00 per mile (3 RPM).
export const DRIVER = {
  cpm: '$0.75',
  share: '32%',
  monthly: [['Insurance', '$500'], ['ELD', '$150']],
  oneTime: [['Sign-on / sign-in', '$500']],
  gross: {
    team: '$18,000–$20,000',
    solo: '$13,000–$15,000+',
    rate: '$3.00/mi (3 RPM)',
  },
}
export const OWNER = {
  dispatch: '10%',
  freight: 'Street loads, mostly dedicated lanes',
  monthly: [['Insurance', '$500'], ['ELD', '$150']],
  escrow: '$2,500',
}
export const STEPS = [
  ['Choose your opportunity', 'Company driver or owner-operator.'],
  ['Submit your application', 'Fill in the short online form.'],
  ['Speak with the ANA team', 'Ask about terms, costs and loads.'],
  ['Complete onboarding', 'Finish the steps the team gives you.'],
]
