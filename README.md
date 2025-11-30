# Example Config

```
parameters:
  - title: Fill in some steps
    ui:field: PrefilliField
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
