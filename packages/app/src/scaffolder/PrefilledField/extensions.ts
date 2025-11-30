import { scaffolderPlugin } from '@backstage/plugin-scaffolder';
import { createScaffolderFieldExtension } from '@backstage/plugin-scaffolder-react';
import { PrefillFieldComponent} from './PrefilledFieldExtension';

export const PrefilledFieldExtension = scaffolderPlugin.provide(
  createScaffolderFieldExtension({
    name: 'PrefillField',
    component: PrefillFieldComponent
  }),
);
