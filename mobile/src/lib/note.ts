export function validateNote(text:string):string {
  const value=text.trim();
  if(!value||value.length>=120) throw Error('Введіть від 1 до 120 символів');
  return value;
}
