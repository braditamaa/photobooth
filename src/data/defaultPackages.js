/**
 * Default packages data
 * Used for initial seeding and fallback when database is unavailable
 */
const defaultPackages = [
  {
    id: 1,
    name: '1x Cetak',
    print_count: 1,
    is_digital_only: 0,
    price: 20000,
    icon: '🖨️',
    description: 'Satu kali cetak foto berkualitas tinggi',
  },
  {
    id: 2,
    name: '2x Cetak',
    print_count: 2,
    is_digital_only: 0,
    price: 35000,
    icon: '📄',
    description: 'Dua kali cetak, cocok untuk berbagi',
  },
  {
    id: 3,
    name: 'Digital Only',
    print_count: 0,
    is_digital_only: 1,
    price: 10000,
    icon: '💾',
    description: 'Simpan foto digital tanpa cetak',
  },
];

export default defaultPackages;
