import {useSelector} from 'react-redux';
// Day 6 API has no Socket.IO server. Keep authenticated polling instead.
export default function useLiveTasks(){
    const polling=useSelector(state=>state.ui.polling);
    const user=useSelector(state=>state.auth.user);
    return user?(polling?'Polling · 30s':'Manual refresh'):'Not signed in';
}
