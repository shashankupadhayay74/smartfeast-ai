import {enquiries} from './api.mjs'
function connect(server){
  server.middlewares.use('/api/enquiries',enquiries)
}
export default {plugins:[{name:'smartfeast-inbox',configureServer:connect,configurePreviewServer:connect}]}
