export const SCHOOL = {
  name: "Brooklyn Academy",
  motto: "Strive and Shine",
  phone: "+256 700 776 972",
  office: "+256 200 913 094",
  whatsapp: "256700776972",
  email: "info@brooklynacademyuganda.com",
  address: "Along Kampala – Mityana Road, Uganda",
};

export function waLink(message = "Hello Brooklyn Academy, I would like to make an enquiry.") {
  return `https://wa.me/${SCHOOL.whatsapp}?text=${encodeURIComponent(message)}`;
}
