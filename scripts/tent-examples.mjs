// Use the same quantities for the price example, the link and the form.
// These are editable item lists at regular rates, never package discounts.
export const examples = {
  '10x20': {plan:'buffet', name:'Buffet line', tables:2, chairs:0},
  '20x20': {plan:'lunch', name:'Backyard lunch', tables:4, chairs:24},
  '20x40': {plan:'reception', name:'Seated reception', tables:8, chairs:48}
};
export const exampleLists = Object.fromEntries(
  Object.entries(examples).map(([size,{plan,tables,chairs}])=>[plan,{size,tables,chairs,city:''}])
);
export const exampleUrl = size => `/tent-rentals/${size}/?plan=${examples[size].plan}#tent-quote`;
