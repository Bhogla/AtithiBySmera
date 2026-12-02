import { PlaceholderPage } from '@/components/layout/PlaceholderPage';
import { CLIENTS_HEADER } from '@/data/clients';
export const metadata = { title: 'Clients · Group-company references' };
export default function ClientsPage() {
  return <PlaceholderPage kicker="Clients" title={CLIENTS_HEADER} lead="Logos of hotels that worked with our group companies, SMERA and Aasna Urza. Full page lands in Phase 4." />;
}
