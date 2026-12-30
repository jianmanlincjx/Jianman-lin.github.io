// Vercount page-view readings observed on 2026-12-30. Counts include loads on
// the launch day. This snapshot and FeedPulse visits overlap and must not be added.
export const pastViews = { root:674, en:15 };
export const pastTotal = pastViews.root + pastViews.en;

// Rough proportions only. These percentages are never sent to FeedPulse.
export const estimatedShares = { CN:90, SG:10 };
const chinaViews=Math.round(pastTotal*estimatedShares.CN/100);
export const estimatedViews={CN:chinaViews,SG:pastTotal-chinaViews};

// Mirror the existing page-specific counter, without making another request.
export function mirrorPageViews(target, footer) {
  if (!target || !footer) return;
  const update = () => {
    const value=footer.textContent.trim();
    if (!/^[0-9][0-9,. ]*$/.test(value)) return;
    target.querySelector('strong').textContent=value;
    target.hidden=false;
  };
  new MutationObserver(update).observe(footer,{subtree:true,childList:true,characterData:true});
  update();
}
