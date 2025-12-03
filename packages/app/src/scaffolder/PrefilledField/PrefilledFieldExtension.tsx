import React, { useEffect, useRef } from 'react';
import { FieldExtensionComponentProps } from '@backstage/plugin-scaffolder-react';
// adjust import path to where OwnedEntityPicker is exported in your build
import { OwnedEntityPicker  } from '../../../../../plugins/scaffolder/src/components/fields/OwnedEntityPicker/OwnedEntityPicker';
import { stringifyEntityRef } from '@backstage/catalog-model';

type AnyForm = Record<string, any>;

const OWNER_PREFILLS: Record<string, { serviceName: string; ownerEmail: string; rdsName: string; rdsType?: string }> = {
  'system:default/terraform-aws-int_adi': {
    serviceName: 'payments-service',
    ownerEmail: 'payments.team@example.com',
    rdsName: 'payments-db',
    rdsType: 'aurora',
  },
  'system:default/CRM': {
    serviceName: 'crm-service',
    ownerEmail: 'crm.team@example.com',
    rdsName: 'crm-db',
    rdsType: 'mssql',
  },
  'system:default/artist-engagement-portal': {
    serviceName: 'analytics-service',
    ownerEmail: 'analytics.team@example.com',
    rdsName: 'analytics-db',
    rdsType: 'mssql',
  },
};

const isEmpty = (v: any) =>
  v === undefined ||
  v === null ||
  (typeof v === 'string' && v.trim() === '') ||
  (Array.isArray(v) && v.length === 0) ||
  (typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length === 0);

export const PrefillFieldComponent = (
  props: FieldExtensionComponentProps<AnyForm>,
): React.ReactElement | null => {
  const {
    formData = {},
    onChange,           // field-level onChange: should be used to update the owner field value
    schema,
    uiSchema,
    required,
    uiOptions = {},
  } = props;

  const [loading, setLoading] = useState(false);

  // Normalize current owner to a string ref (or undefined)
  const currentOwnerRef: string | undefined = (() => {
    const v = formData.owner;
    if (!v) return undefined;
    return typeof v === 'string' ? v : stringifyEntityRef(v);
  })();

  const lastOwner = useRef<string | undefined>(undefined);

  // Prefill top-level fields (serviceName, ownerEmail, rds) when owner changes.
  // IMPORTANT: do not call the field onChange to write the whole form while user types.
  // Instead, call onChange with a full form object only from this effect (safe single write).
  useEffect(() => {
    const ownerRef = currentOwnerRef?.trim();
    if (!ownerRef || ownerRef === lastOwner.current) {
      lastOwner.current = ownerRef;
      return;
    }

    const defaults = OWNER_PREFILLS[ownerRef];
    lastOwner.current = ownerRef;

    if (!defaults) return;

    setLoading(true);
    // Build a new top-level formData object
    const next: AnyForm = { ...formData };
    let changed = false;

    if (isEmpty(next.serviceName)) {
      next.serviceName = defaults.serviceName;
      changed = true;
    }

    if (isEmpty(next.ownerEmail)) {
      next.ownerEmail = defaults.ownerEmail;
      changed = true;
    }

    const rdsType = defaults.rdsType ?? 'aurora';
    const rdsName = defaults.rdsName;
    console.log('before', formData);
    // Ensure we update top-level next.rds (not owner.rds)
    if (!Array.isArray(next.rds) || next.rds.length === 0) {
      next.rds = [{ rdsType, name: rdsName }];
      changed = true;
    } else {
      const rest = next.rds.slice(1);
      const currentFirst = next.rds[0] ?? {};
      const needsUpdate = currentFirst.name !== rdsName || currentFirst.rdsType !== rdsType;
      if (needsUpdate) {
        const newFirst = { ...currentFirst, rdsType, name: rdsName };
        next.rds = [newFirst, ...rest];
        changed = true;
      } else {
        // still replace to ensure a fresh object reference if you want a write on owner change:
        next.rds = [{ ...currentFirst, rdsType, name: rdsName }, ...rest];
        changed = true;
      }
    } 
 
    if (changed) {
      // Write the full formData object with top-level rds updated
      // This is a single write from the effect; owner field remains editable because
      // the field-level onChange is used only for owner changes below.
      onChange(next);
    }
    setLoading(false);
  // Depend on the normalized owner string and onChange
  }, [currentOwnerRef, onChange, formData]);

  // When the picker changes, emit a string owner ref and update only the owner field value.
  // This keeps the field editable and satisfies the schema type: string.
  const handleOwnerChange = (selection: any) => {
    if (!selection) {
      onChange({ ...formData, owner: undefined });
      return;
    }
    const ref = typeof selection === 'string' ? selection : stringifyEntityRef(selection);
    // IMPORTANT: call onChange with the full form object where owner is the string ref,
    // because scaffolder field onChange expects the whole formData object in many setups.
    // If your scaffolder expects only the field value, change to onChange(ref).
    // Try the conservative approach first:
    onChange({ ...formData, owner: ref });
    console.log('after', formData);
  };

  // Render OwnedEntityPicker with the props it expects so it remains interactive.
  return (
    <OwnedEntityPicker
      schema={schema}
      uiSchema={uiSchema}
      required={required}
      formData={currentOwnerRef}
      onChange={handleOwnerChange}
      {...uiOptions}
      disabled={loading}
    />
  );
};

