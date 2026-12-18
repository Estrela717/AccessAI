'use strict';
// Written separately from the standard 26+12 regression cases. Informal
// phrasing stresses semantic retrieval. It is an authored challenge set, not
// survey data or an estimate of accuracy for all riders. Never train on it.
const {base}=require('./guide-cases.cjs');
const transferCases=[
  ['T01','如果不方便在北角换乘呢？','compare_transfer',['QUB-AJ8','YAT-WORK','MTR-LINES'],'仍经过北角'],
  ['T02','换乘站电梯坏了，能不能到别处转车？','compare_transfer',['QUB-AJ8','MTR-LINES'],'鲗鱼涌'],
  ['T03','我不方便在欣澳换乘，能走别的路线吗？','compare_transfer',['MTR-LINES'],'未找到备选',{rail:{...base.rail,to:'DIS'}}],
  ['T04','北角整站关闭，我不能经过北角站','clarify',[],''],
  ['T05','不在荔景换乘可以吗？','compare_transfer',['MTR-LINES','DIS-WORK'],'美孚',{rail:{...base.rail,to:'DIS'}}],
  ['T06','换乘站的付费区有没有电梯？','search_facilities',['QUB-AJ8'],'鲗鱼涌',{rail:{...base.rail,avoidTransfer:'NOP'}},['NOP-AJ8']],
  ['T07','从尖沙咀到油塘，终点闸外有洗手间吗？','check_journey',['YAT-WORK','MTR-LINES'],'未检索到闸外',{},['TST-MJ4','YAT-MJ5']],
  ['T08','太平山站内有电梯吗？','clarify',[],''],
];
const spokenCases=[
  ['P01','在九龙塘，我的电动轮椅电池快见底了，哪儿能补点电？','search_facilities',['KOT-MJ8'],'充电'],
  ['P02','我在尖沙咀，只是来送人的，检票口外能解手吗？','search_facilities',['TST-MJ4'],'闸外',{},['TST-MJ5']],
  ['P03','油塘站，检票口外等家人，哪里能去趟洗手间？','search_facilities',[],'未检索到闸外',{},['YAT-MJ5']],
  ['P04','在香港大学站，有没有靠手指辨方向的平面图？','search_facilities',['HKU-VIn1'],'触觉'],
  ['P05','北角站，广播声音对我没用，我想看屏幕上写的通知。','search_facilities',['NOP-HJ2'],'显示系统'],
  ['P06','中环站，从候车的地方到车厢之间空了一截，有板子能搭一下吗？','search_facilities',['CEN-MJ2'],'折板'],
  ['P07','在九龙塘，这辆轮椅比较占地方，有没有宽一点的检票通道？','search_facilities',['KOT-MJ1'],'宽闸机'],
  ['P08','在旺角东，我戴着人工耳蜗，想找感应环路。','search_facilities',['MKK-HJ1'],'感应环回'],
  ['P09','我在香港大学站，能沿着地面凸起的条纹辨方向吗？','search_facilities',['HKU-VJ1'],'引导径'],
  ['P10','轮椅在金钟站过检票的地方，普通通道太窄，有更宽的吗？','search_facilities',['ADM-MJ1'],'宽闸机'],
  ['P11','在尖沙咀，能给我一块板把轮椅推进车厢吗？','search_facilities',['TST-MJ2'],'折板'],
  ['P12','中环有没有让我看文字了解列车消息的屏幕？','search_facilities',['CEN-HJ2'],'显示系统'],
];
module.exports={transferCases,spokenCases};
