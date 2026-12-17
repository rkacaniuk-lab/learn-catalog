import {completed,getStatus,readProgress,type Progress} from '../../src/lib/progress';
const catalog=[{id:1},{id:2}];
test('В02: зміна статусу A не впливає на B',()=>{
  const data:Progress={};
  expect(completed(catalog,data)).toBe(0);
  data[1]='Завершено';
  expect(completed(catalog,data)).toBe(1);
  data[1]='У процесі';
  const restored=readProgress(JSON.stringify(data));
  expect(getStatus(restored,1)).toBe('У процесі');
  expect(getStatus(restored,2)).toBe('Не почато');
  expect(completed(catalog,restored)).toBe(0);
});
test('В02: поза каталогом завершені записи не рахуються',()=>{
  expect(completed(catalog,{1:'Завершено',3:'Завершено'})).toBe(1);
});
test('В02: невідомий статус відхиляється',()=>{
  expect(()=>readProgress('{"1":"невідомо"}')).toThrow();
});
