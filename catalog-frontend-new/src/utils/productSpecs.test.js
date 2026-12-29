import { splitSpecs, buildSpecs } from './productSpecs';

const width = { _id: '1', name: 'Genişlik', type: 'product_measurements' };
const waterproof = { _id: '2', name: 'Su Geçirmez', type: 'product_properties' };
const kitchen = { _id: '3', name: 'Mutfak', type: 'usage_area' };
const features = [width, waterproof, kitchen];

test('kayıtlı özellikler seçili gelir', () => {
  expect(splitSpecs(['Genişlik: 50 cm', 'Su Geçirmez', 'Elle yazılan'], features)).toEqual({
    selected: [width, waterproof],
    values: { 1: '50 cm' },
    manual: ['Elle yazılan']
  });
});

test('yeni özellik eklenince eskiler korunur', () => {
  const { selected, values, manual } = splitSpecs(['Genişlik: 50 cm', 'Elle yazılan', 'Su Geçirmez'], features);
  expect(buildSpecs(manual, [...selected, kitchen], values)).toEqual([
    'Elle yazılan', 'Genişlik: 50 cm', 'Su Geçirmez', 'Mutfak'
  ]);
});

test('iki nokta içeren değerler ve tekrarlanan ölçüler kaybolmaz', () => {
  const specs = ['Genişlik: 1:2 oran', 'Genişlik: 80 cm', 'Su Geçirmez: evet'];
  const { selected, values, manual } = splitSpecs(specs, features);
  expect(buildSpecs(manual, selected, values).sort()).toEqual([...specs].sort());
});
