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

function transformResources(resources) {
  if (!resources || !Array.isArray(resources.locals)) return resources;

  const transformed = {
    locals: resources.locals.map(entry => {
      const newEntry = {};
      for (const [resourceKey, resourceVal] of Object.entries(entry)) {
        if (resourceVal && typeof resourceVal === 'object' && !Array.isArray(resourceVal)) {
          // Convert object of subkeys to an array of objects with injected name
          newEntry[resourceKey] = Object.entries(resourceVal).map(([subKey, subVal]) => {
            if (subVal && typeof subVal === 'object' && !Array.isArray(subVal)) {
              return { name: subKey, ...subVal };
            }
            // If subVal isn't an object, wrap it
            return { name: subKey, value: subVal };
          });
        } else {
          // Preserve non-object or already-array values
          newEntry[resourceKey] = resourceVal;
        }
      }
      return newEntry;
    })
  };
  return transformed;
}

result = transformResources(resources)
const util = require('util')
console.log(util.inspect(result, {showHidden: false, depth: null, colors: true}))
console.dir(result, {'maxArrayLength': null});
