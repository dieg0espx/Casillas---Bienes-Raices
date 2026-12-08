import type { Agent, TeamMember } from './types'
import { CDN } from '../lib/media'

export const agent: Agent = {
  name: 'Abril Elizabeth Casillas Espinosa',
  company: 'Casillas Bienes Raíces',
  bio: 'Asesora inmobiliaria apasionada por ayudarte a encontrar tu hogar o inversión ideal en Mérida. Te acompaño con profesionalismo, confianza y atención personalizada. Tu patrimonio, en buenas manos.',
  location: 'Mérida, Yucatán',
  address: 'Calle 20 K #208, La Florida, C.P. 97138, Mérida, Yucatán',
  memberSince: 2025,
  logo: `${CDN}/logo-casillas.png`,
  teamPhoto: `${CDN}/equipo-abril-guillermo.webp`,
  pincaliUrl: 'https://www.pincali.com/inmobiliarios/abrilcasillasbienesraicesmid',
  profecoContract: '3764-2025',
  email: 'contacto@casillasbienesraices.com',
  team: [
    {
      name: 'Abril',
      phone: '9994560594',
      bio: 'Asesora inmobiliaria apasionada por ayudarte a encontrar tu hogar o inversión ideal en Mérida. Te acompaño con profesionalismo, confianza y atención personalizada. Tu patrimonio, en buenas manos.',
    },
    {
      name: 'Guillermo',
      phone: '9993688880',
      bio:
        'Hola, soy Guillermo.\n' +
        'Acompaño a personas, familias e inversionistas en la compra, venta y renta de propiedades. También ofrezco asesoría para invertir en inmuebles comerciales, ayudándote a evaluar opciones según tus objetivos y necesidades.\n' +
        'Me caracterizo por brindar atención cercana, información clara y acompañamiento durante cada etapa del proceso.\n' +
        '¿Buscas tu próximo hogar o una oportunidad de inversión? Estoy aquí para ayudarte.',
    },
  ],
}

/** 999 456 0594 */
export function formatPhone(member: TeamMember): string {
  return member.phone.replace(/(\d{3})(\d{3})(\d{4})/, '$1 $2 $3')
}

export function telHref(member: TeamMember): string {
  return `tel:+52${member.phone}`
}

export function whatsappHref(member: TeamMember, message?: string): string {
  const text = message ? `?text=${encodeURIComponent(message)}` : ''
  return `https://wa.me/52${member.phone}${text}`
}
