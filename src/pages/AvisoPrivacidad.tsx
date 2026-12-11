import { useEffect } from 'react'
import { agent } from '../data/agent'

// Privacy notice (LFPDPPP). Its URL is the one given to the Meta instant forms, so keep the path.
export function AvisoPrivacidad() {
  useEffect(() => {
    const prev = document.title
    document.title = `Aviso de privacidad | ${agent.company}`
    return () => {
      document.title = prev
    }
  }, [])

  return (
    <>
      <header className="page-header">
        <div className="container">
          <h1>Aviso de privacidad</h1>
          <p>Última actualización: diciembre de 2026</p>
        </div>
      </header>

      <section className="section section--tight">
        <div className="container privacy">
          <h2>Responsable de tus datos</h2>
          <p>
            {agent.name}, que opera como {agent.company}, con domicilio en {agent.address}, es
            responsable del uso y protección de tus datos personales, conforme a la Ley Federal de
            Protección de Datos Personales en Posesión de los Particulares.
          </p>

          <h2>Datos que recabamos</h2>
          <p>
            Nombre, correo electrónico, teléfono, la propiedad que te interesa, tus respuestas a
            los formularios (por ejemplo, cuándo quieres visitar o si vives en Mérida) y el anuncio
            o página desde la que nos contactaste. Los obtenemos cuando llenas un formulario en
            este sitio, en un formulario de Facebook o Instagram, o cuando nos escribes por
            WhatsApp o correo. No recabamos datos sensibles.
          </p>

          <h2>Para qué los usamos</h2>
          <p>
            Para responder tu solicitud, agendar visitas, darte información de las propiedades que
            te interesan y darle seguimiento a tu proceso de compra, venta o renta. De forma
            secundaria, para enviarte opciones similares y medir qué anuncios funcionan. Si no
            quieres que usemos tus datos para estos fines secundarios, escríbenos al correo de
            abajo.
          </p>

          <h2>Con quién los compartimos</h2>
          <p>
            Guardamos tus datos en nuestro sistema de gestión de clientes (HubSpot) y los
            recibimos a través de Meta (Facebook e Instagram) cuando usas sus formularios. Estos
            proveedores solo los tratan por cuenta nuestra. No vendemos ni rentamos tus datos. Solo
            los compartimos con desarrolladores, notarios o instituciones de crédito cuando sea
            necesario para la operación que tú solicites.
          </p>

          <h2>Tus derechos (ARCO)</h2>
          <p>
            Puedes acceder a tus datos, rectificarlos, cancelarlos u oponerte a su uso, así como
            revocar tu consentimiento, enviando un correo a{' '}
            <a href={`mailto:${agent.email}`}>{agent.email}</a> con tu nombre, el derecho que
            quieres ejercer y un medio para responderte. Te contestaremos en un máximo de 20 días
            hábiles.
          </p>

          <h2>Cookies</h2>
          <p>
            Este sitio usa cookies y herramientas de medición (Google Tag Manager, Meta Pixel y
            HubSpot) para saber desde qué anuncio llegaste y mejorar nuestras campañas. Puedes
            desactivarlas en la configuración de tu navegador.
          </p>

          <h2>Cambios a este aviso</h2>
          <p>Publicaremos cualquier cambio a este aviso en esta misma página.</p>
        </div>
      </section>
    </>
  )
}
