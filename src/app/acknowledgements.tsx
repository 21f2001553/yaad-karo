import { LegalPage } from '@/components/legal-page';
import { ACKNOWLEDGEMENTS } from '@/content/legal';

export default function AcknowledgementsScreen() {
  return <LegalPage doc={ACKNOWLEDGEMENTS} />;
}
