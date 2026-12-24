// Netlify invokes this only for verified form submissions. An estimate,
// an abandoned cart and clicking Apply never use up the welcome offer.
import {getStore} from '@netlify/blobs';

export async function rememberRequest(data,store) {
  if (data?.agreement_version!=='RR-AGR-v1.0' || data.agreed!=='yes' || !data.signer_name ||
      !data.signed_at || !data.quote_number || !data.signature_png || !(Number(data.discount)>0)) return;
  const ref=/^(RAYS10-[A-F0-9]{12}) saves /.exec(data.notes || '')?.[1];
  if (!ref) return;
  const key='offers/'+ref;
  const current=await store.getWithMetadata(key,{type:'text'});
  if (current?.data==='active' && current.etag) {
    await store.set(key,'requested',{onlyIfMatch:current.etag});
  }
}

export default {
  async formSubmitted(event) {
    if (event.data?.agreement_version!=='RR-AGR-v1.0') return;
    await rememberRequest(event.data,getStore({name:'rays-rental-email-offers',consistency:'strong'}));
  }
};
