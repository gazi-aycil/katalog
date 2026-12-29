import { Link } from 'react-router-dom';
import { externalLink } from './contact';
import { isExternal } from './siteContent';

// Panelde seçilen adres sitedeki bir sayfa da olabilir, başka bir site de
export const linkProps = (to) => (isExternal(to) ? externalLink(to) : { component: Link, to: to || '/' });
