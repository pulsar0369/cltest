import * as migration_20261212_201416_initial from './20261212_201416_initial';

export const migrations = [
  {
    up: migration_20261212_201416_initial.up,
    down: migration_20261212_201416_initial.down,
    name: '20261212_201416_initial'
  },
];
