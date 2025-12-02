# Example Config

Based on the selection of the system resouce this plugin will prefill formData and put default values in the template.


```
parameters:
  - title: Fill in some steps
    ui:field: PrefillField
    ui:options:
      allowArbitraryValues: false
      catalogFilter:
       - kind: System
        
  - title: RDS
    properties:
      rds:
        title: RDS
        type: array
        items:
          type: object
          properties:
            rdsType:
              title: RdsType
              type: string
              default: aurora
              enum:
                - aurora
                - mssql
            name:
              title: name
              type: string
```
