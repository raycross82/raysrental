// One definition of the optional sidewall preference field. Every entry point that posts to
// the existing "quote" Netlify form renders it from here, so the static registration on
// /quote/ and the tent page forms always carry the same field name and the same values.
// No prices or availability promises belong in this field: Ray confirms both with the quote.
export const SIDEWALL_FIELD = 'sidewallPreference';
export const SIDEWALL_LABEL = 'Sidewall preference (optional)';
export const SIDEWALL_HELP = 'Sidewall availability and any additional charges will be confirmed with your quote.';
export const SIDEWALL_BLANK = 'No preference';
export const SIDEWALL_CHOICES = ['Open-sided tent', 'Solid sidewalls', 'Windowed sidewalls', 'Please recommend an option'];

const options = () => '<option value="" selected>' + SIDEWALL_BLANK + '</option>' +
  SIDEWALL_CHOICES.map(v => '<option value="' + v + '">' + v + '</option>').join('');

// Tent pages: sits in the .rr-availability-fields grid beside the tent size select.
export const tentPageField = () => '<div class="rr-wide rr-sidewall-field"><label for="tent-sidewall">' + SIDEWALL_LABEL +
  '</label><select name="' + SIDEWALL_FIELD + '" id="tent-sidewall" aria-describedby="tent-sidewall-help">' + options() +
  '</select><small id="tent-sidewall-help">' + SIDEWALL_HELP + '</small></div>';

// /quote/: sits under the party tent quantity rows, inside the registered form.
export const quotePageField = () => '<div class="rr-sidewall-field"><label for="q-sidewall">' + SIDEWALL_LABEL +
  '</label><select name="' + SIDEWALL_FIELD + '" id="q-sidewall" aria-describedby="q-sidewall-help">' + options() +
  '</select><p class="legend-sub" id="q-sidewall-help">' + SIDEWALL_HELP + '</p></div>';

// Same-page CTAs. Without JavaScript they are plain links to the form; with it they also
// preselect their value. Each one names exactly one choice.
export const cta = (value, text, cls = 'btn btn-outline') => {
  if (!SIDEWALL_CHOICES.includes(value)) throw new Error('Unknown sidewall choice ' + value);
  return '<a class="' + cls + '" href="#tent-quote" data-sidewall="' + value + '">' + text + '</a>';
};
