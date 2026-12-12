import * as migration_20261212_201416_initial from './20261212_201416_initial';
import * as migration_20261212_201946_media_storage_prefix from './20261212_201946_media_storage_prefix';

export const migrations = [
  {
    up: migration_20261212_201416_initial.up,
    down: migration_20261212_201416_initial.down,
    name: '20261212_201416_initial',
  },
  {
    up: migration_20261212_201946_media_storage_prefix.up,
    down: migration_20261212_201946_media_storage_prefix.down,
    name: '20261212_201946_media_storage_prefix'
  },
];
