const util = require('util')
const resources = { "locals": [
    {
        'rds': {
		'db': {
			'instance_size': 'db.m5.large'
		}
	},
        'acm': {
		'name': {
			'dns_alias': 'primera'
		},
		'demo': {
			'dns_alias': 'demo'
		}
	}
    }
]};
const devenv = {
    'rds': {
	    'db': {
		    'env_vars':[{
			    'demo': 'value',
			    'env': 'dev'
			
		    }]
		}
	},
};

function isPlainObject(v) {
  return v && typeof v === 'object' && !Array.isArray(v);
}

function deepMerge(target = {}, source = {}) {
  const out = { ...target };
  for (const [key, srcVal] of Object.entries(source)) {
    const tgtVal = out[key];
    if (isPlainObject(tgtVal) && isPlainObject(srcVal)) {
      out[key] = deepMerge(tgtVal, srcVal);
    } else {
      out[key] = srcVal;
    }
  }
  return out;
}

function mergeResources(...objs) {
  return objs.reduce((acc, obj) => {
    const result = { ...acc };
    for (const [key, val] of Object.entries(obj)) {
      if (isPlainObject(val) && isPlainObject(result[key])) {
        result[key] = deepMerge(result[key], val);
      } else {
        result[key] = val;
      }
    }
    return result;
  }, {});
}

function toNameArrays(input) {
  if (!input || typeof input !== 'object') return input;

  const isPlainObject = v => v && typeof v === 'object' && !Array.isArray(v);
  const out = Array.isArray(input) ? [] : {};

  if (Array.isArray(input)) {
    return input.map(item => toNameArrays(item));
  }

  for (const [key, val] of Object.entries(input)) {
    if (isPlainObject(val)) {
      const allSubkeysAreObjects = Object.values(val).every(isPlainObject);
      if (Object.keys(val).length > 0 && allSubkeysAreObjects) {
        out[key] = Object.entries(val).map(([subKey, subVal]) => ({ name: subKey, ...subVal }));
      } else {
        out[key] = toNameArrays(val);
      }
    } else if (Array.isArray(val)) {
      out[key] = val.map(item => toNameArrays(item));
    } else {
      out[key] = val;
    }
  }
  return out;
}

const merged = mergeResources(resources.locals[0], devenv);
console.log(JSON.stringify(toNameArrays(merged), null, 2));
