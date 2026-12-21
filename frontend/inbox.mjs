import {inbox} from './api.mjs'
const db=inbox()
const rows=db.prepare('SELECT * FROM requests ORDER BY rowid DESC').all()
for(const row of rows)console.log(row.created+' UTC',row.reference,JSON.parse(row.details))
console.log(rows.length+' enquiries')
db.close()
