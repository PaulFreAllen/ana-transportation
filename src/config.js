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

// NOTE: the "3 RPM" mileage incentive is intentionally NOT published until confirmed.
export const DRIVER = {
  cpm: '$0.75',
  share: '32%',
  monthly: [['Insurance', '$500'], ['ELD', '$150']],
  oneTime: [['Sign-in payment', '$500']],
  gross: { team: '$18,000–$20,000', solo: '$13,000–$15,000+' },
}
export const OWNER = {
  dispatch: '10%',
  monthly: [['Insurance', '$500'], ['ELD', '$150']],
  escrow: '$250–$2,500',
}
export const STEPS = [
  ['Choose your opportunity', 'Company driver or owner-operator.'],
  ['Submit your application', 'Fill in the short online form.'],
  ['Speak with the ANA team', 'Ask about terms, costs and loads.'],
  ['Complete onboarding', 'Finish the steps the team gives you.'],
]
