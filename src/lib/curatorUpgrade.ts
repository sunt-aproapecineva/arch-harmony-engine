export const curatorContacts = {
  telegram: 'https://t.me/d1ana13',
  email: 'mailto:founder@morarvictor.com',
  whatsapp: 'https://wa.me/37378194163',
};

export function showsCuratorUpgrade(courseId: string | null, moduleId: string, locked: boolean) {
  return courseId === 'start' && moduleId === 'st-m-8' && locked;
}