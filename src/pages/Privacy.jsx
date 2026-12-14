import { STORE, whatsappLink } from '../config/store';



const Section = ({ title, children }) => (
  <section className="mt-10">
    <h2 className="text-3xl font-semibold text-ink">{title}</h2>
    <div className="mt-3 space-y-3 text-sm leading-relaxed text-gray-700">{children}</div>
  </section>
);

const Privacy = () => {
  const responsable = STORE.legalName || STORE.name;
  const wa = whatsappLink('Hola, tengo una consulta sobre mis datos personales');

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-4xl sm:text-5xl font-semibold text-ink">Política de tratamiento de datos personales</h1>
      <p className="mt-3 text-sm text-gray-500">
        En cumplimiento de la Ley 1581 de 2012 y el Decreto 1377 de 2013 (compilado en el Decreto 1074 de 2015).
      </p>

      <Section title="1. Responsable del tratamiento">
        <p>
          <strong>{responsable}</strong>
          {STORE.nit && <> (identificación {STORE.nit})</>}
          {STORE.address && <>, ubicado en {STORE.address}</>}.
        </p>
        <ul className="list-disc pl-5 space-y-1">
          {STORE.contactEmail && <li>Correo: {STORE.contactEmail}</li>}
          {wa && (
            <li>
              WhatsApp:{' '}
              <a href={wa} target="_blank" rel="noreferrer" className="underline text-gold-dark">escríbenos aquí</a>
            </li>
          )}
          <li>También puedes acudir personalmente a nuestro local.</li>
        </ul>
      </Section>

      <Section title="2. Datos que recolectamos">
        <p>
          Al registrarte: nombre de usuario, correo electrónico y contraseña (esta se guarda cifrada). Al hacer un
          pedido: nombre completo y número de documento de quien recogerá la pieza, teléfono de contacto y, si lo
          escribes, notas del pedido.
        </p>
      </Section>

      <Section title="3. Finalidades">
        <ul className="list-disc pl-5 space-y-1">
          <li>Crear y administrar tu cuenta y tus pedidos.</li>
          <li>Verificar tu identidad al entregarte la pieza en el local, comparando tu documento con el pedido.</li>
          <li>Contactarte sobre el estado de tu pedido.</li>
          <li>Llevar el registro de las ventas y cumplir obligaciones legales, contables y tributarias.</li>
        </ul>
      </Section>

      <Section title="4. Autorización">
        <p>
          Al marcar la casilla de autorización en el pedido, aceptas de forma libre, previa e informada el tratamiento
          de tus datos para las finalidades de esta política. El suministro de tu documento es facultativo, pero sin
          él no podemos verificar la entrega ni completar tu pedido.
        </p>
      </Section>

      <Section title="5. Tus derechos como titular">
        <ul className="list-disc pl-5 space-y-1">
          <li>Conocer, actualizar y rectificar tus datos personales.</li>
          <li>Solicitar prueba de la autorización que nos diste.</li>
          <li>Ser informado sobre el uso que se ha dado a tus datos.</li>
          <li>Presentar quejas ante la Superintendencia de Industria y Comercio (SIC) por infracciones a la ley.</li>
          <li>Revocar la autorización y solicitar la supresión de tus datos, cuando no exista un deber legal o contractual de conservarlos.</li>
          <li>Acceder de forma gratuita a tus datos personales.</li>
        </ul>
      </Section>

      <Section title="6. Cómo ejercer tus derechos">
        <p>
          Envíanos tu solicitud por {STORE.contactEmail ? 'correo o ' : ''}WhatsApp, o personalmente en el local,
          indicando tu nombre, tu documento y lo que necesitas. Responderemos las consultas en un máximo de diez (10)
          días hábiles y los reclamos en un máximo de quince (15) días hábiles, conforme a la ley.
        </p>
      </Section>

      <Section title="7. Seguridad y conservación">
        <p>
          Aplicamos medidas técnicas y administrativas para proteger tus datos. Los conservamos mientras sean
          necesarios para las finalidades descritas y durante el tiempo que exijan las normas contables y
          tributarias.
        </p>
      </Section>

      <Section title="8. Cambios a esta política">
        <p>
          Si la modificamos, publicaremos la nueva versión en esta página. Última actualización: diciembre de 2026.
        </p>
      </Section>
    </div>
  );
};

export default Privacy;
