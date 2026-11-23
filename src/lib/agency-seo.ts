export function agencyMetadata(name:string,trade:string,city:string,lang:'fr'|'ar'){
  const tail=` — ${trade} — ${city}`;
  const title=name.slice(0,Math.max(1,59-tail.length))+tail;
  const description=lang==='ar'?`${name}، ${trade} في ${city}. اطّلع على الخدمات ونطاق التدخل، ثم اطلب عرض سعر عبر Page.ma حسب احتياجاتك وتوفّر مقدّمي الخدمات.`:`${name}, ${trade} à ${city}. Consultez les prestations et la zone couverte, puis demandez un devis via Page.ma selon vos besoins et disponibilités.`;
  return {title:title.slice(0,59),description:description.slice(0,154)};
}
