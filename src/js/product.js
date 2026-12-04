import { getParam, loadHeaderFooter, qs } from './utils.mjs';
import ExternalServices from './ExternalServices.mjs';
import ProductDetails from './ProductDetails.mjs';

async function init() {
  await loadHeaderFooter();
  const productId = getParam('id');
  const services = new ExternalServices();
  const details = new ProductDetails(productId, services, qs('#product-detail-container'));
  await details.init();
}

init();