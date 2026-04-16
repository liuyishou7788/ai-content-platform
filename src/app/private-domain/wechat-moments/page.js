'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Smartphone, Settings, Sparkles, ThumbsUp, MessageCircle, ClipboardCheck } from 'lucide-react';
import '../../topics/topics.css';
import '../private-domain.css';

const PLAN_DATA = [
  { id: 1, day: '周一', date: '03-24', time: '08:30', type: '专业干货', content: '短视频获客3个底层逻辑，实体老板必看', status: 'published', likes: 12, comments: 3 },
  { id: 2, day: '周二', date: '03-25', time: '12:00', type: '客户案例', content: '烘焙店老板3个月从月亏2万到月赚8万的真实复盘', status: 'published', likes: 28, comments: 7 },
  { id: 3, day: '周三', date: '03-26', time: '19:30', type: '互动提问', content: '你们觉得实体店最难解决的问题是什么？', status: 'scheduled', likes: 0, comments: 0 },
  { id: 4, day: '周四', date: '03-27', time: '08:30', type: '行业热点', content: '抖音最新算法调整，这3类内容流量暴涨', status: 'scheduled', likes: 0, comments: 0 },
  { id: 5, day: '周五', date: '03-28', time: '12:00', type: '成交晒单', content: '本周又签了2个同城客户，附合作过程', status: 'draft', likes: 0, comments: 0 },
  { id: 6, day: '周六', date: '03-29', time: '20:00', type: '生活思考', content: '做传媒2年最大的感悟：内容是最便宜的获客方式', status: 'draft', likes: 0, comments: 0 },
  { id: 7, day: '周日', date: '03-30', time: '空', type: '休息日', content: '', status: 'empty', likes: 0, comments: 0 },
];

const INTERACTIONS = [
  { name: '李老板', avatar: '李', avatarBg: '#ef4444', tag: 'A类-高意向', action: '评论了你', content: '王总这个方案我很感兴趣，你们有没有专门做餐饮的案例？', time: '10分钟前', replied: false },
  { name: '张总',  avatar: '张', avatarBg: '#4f6ef4', tag: 'B类-活跃',   action: '点赞了你', content: '', time: '32分钟前', replied: true },
  { name: '陈老板', avatar: '陈', avatarBg: '#ef4444', tag: 'A类-高意向', action: '私信了你', content: '你好，我想了解一下你们的服务价格', time: '1小时前', replied: false },
  { name: '刘总',  avatar: '刘', avatarBg: '#6b7280', tag: 'C类-沉睡',   action: '看过你的朋友圈', content: '', time: '2小时前', replied: false },
  { name: '王姐',  avatar: '王', avatarBg: '#4f6ef4', tag: 'B类-活跃',   action: '评论了你', content: '实用！转发给我们老板了', time: '3小时前', replied: true },
  { name: '赵老板', avatar: '赵', avatarBg: '#ef4444', tag: 'A类-高意向', action: '评论了你', content: '王总，你们能帮我们做抖音矩阵吗？最近生意不好做', time: '昨天', replied: false },
];

const REPLY_TEMPLATES = [
  '感谢关注！您这边是做[行业]的吗？我们正好有几个同类客户的成功案例，方便加个微信详聊？',
  '李老板您好！我们专门服务本地实体商家，已帮助50+商家实现线上获客突破，可以给您发一份案例册参考～',
  '感谢点赞支持！如果您对短视频获客感兴趣，欢迎私信我，帮您做一个免费的账号诊断。',
];

function WeChatMomentsInner() {
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState('create');
  const [persona, setPersona] = useState('传媒公司老板');
  const [momentText, setMomentText] = useState('');
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [interactions, setInteractions] = useState(INTERACTIONS);

  useEffect(() => {
    const copy = searchParams.get('copy');
    if (copy) {
      setMomentText(decodeURIComponent(copy));
      setActiveTab('create');
    }
  }, [searchParams]);

  return (
    <div className="pd-page animate-fade-in">
      <div className="novo-page-header">
        <div className="novo-header-left">
          <div className="novo-header-icon" style={{ background: 'rgba(255,255,255,0.25)' }}>
            <Smartphone size={22} strokeWidth={1.8} color="white" />
          </div>
          <div>
            <h1 className="novo-page-title">朋友圈获客系统</h1>
            <p className="novo-page-desc">基于AI人设定制，自动生成朋友圈高转化图文，支持分发与互动追踪</p>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.8)', whiteSpace: 'nowrap' }}>当前人设：</span>
          <select
            className="novo-input"
            style={{width: 'auto', display: 'inline-block', padding: '7px 12px', fontSize: 13, background: 'rgba(255,255,255,0.15)', borderColor: 'rgba(255,255,255,0.3)', color: 'white'}}
            value={persona}
            onChange={(e) => setPersona(e.target.value)}
          >
            <option value="传媒公司老板">传媒公司老板 (短视频业务)</option>
            <option value="AI社群主理人">AI社群主理人 (知识付费)</option>
            <option value="实体店赋能专家">实体店赋能专家</option>
          </select>
          <button className="novo-btn novo-btn-secondary novo-btn-sm" style={{ borderColor: 'rgba(255,255,255,0.3)', color: 'white' }}>
            <Settings size={12} strokeWidth={2} /> 设置档案
          </button>
        </div>
      </div>

      <div className="novo-tabs">
        <button
          className={`novo-tab ${activeTab === 'create' ? 'active' : ''}`}
          onClick={() => setActiveTab('create')}
        >
          <Sparkles size={14} strokeWidth={2} />
          AI智能创作
        </button>
        <button
          className={`novo-tab ${activeTab === 'plan' ? 'active' : ''}`}
          onClick={() => setActiveTab('plan')}
        >
          发布计划 (日历)
        </button>
        <button
          className={`novo-tab ${activeTab === 'interaction' ? 'active' : ''}`}
          onClick={() => setActiveTab('interaction')}
        >
          <MessageCircle size={14} strokeWidth={2} />
          互动与转化追踪
        </button>
      </div>

      {activeTab === 'create' && (
        <div className="animate-slide-in" style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px'}}>
          {/* Left: Input */}
          <div className="novo-card">
            <div className="novo-card-body">
              <h3 style={{marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px', fontSize: '15px', fontWeight: 700}}>
                <span style={{width: '24px', height: '24px', borderRadius: '50%', background: '#4f6ef4', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 700, flexShrink: 0}}>1</span>
                选择内容方向
              </h3>

              <div>
                <label style={{display: 'block', fontSize: '14px', fontWeight: 600, color: '#374151', marginBottom: '10px'}}>今天想发什么类型的朋友圈？</label>
                <div className="tag-cloud">
                  <button className="tag active">专业干货分享</button>
                  <button className="tag">客户成功案例</button>
                  <button className="tag">日常生活/创业思考</button>
                  <button className="tag">成交晒单/转账截图</button>
                  <button className="tag">互动提问 (诱导评论)</button>
                  <button className="tag">行业热点点评</button>
                </div>
              </div>

              <div style={{marginTop: '20px'}}>
                <label style={{display: 'block', fontSize: '14px', fontWeight: 600, color: '#374151', marginBottom: '10px'}}>一句话说明核心内容（可选）：</label>
                {momentText && (
                  <div style={{fontSize: '12px', color: '#4f6ef4', marginBottom: '6px', display:'flex', alignItems:'center', gap:'4px'}}><ClipboardCheck size={12} strokeWidth={2} /> 已从文案页导入内容</div>
                )}
                <textarea
                  className="novo-textarea"
                  rows="3"
                  placeholder={`例如：今天帮一个同城餐饮店老板策划了开业活动，3天收回成本... (系统会使用【${persona}】的语气展开)`}
                  value={momentText}
                  onChange={e => setMomentText(e.target.value)}
                ></textarea>
              </div>

              <div style={{marginTop: '20px'}}>
                <label style={{display: 'block', fontSize: '14px', fontWeight: 600, color: '#374151', marginBottom: '10px'}}>配图要求：</label>
                <select className="novo-input" style={{fontSize: '13px'}}>
                  <option>AI自动生成相关配图 (消耗1算力)</option>
                  <option>我自己上传图片</option>
                  <option>纯文字，不配图</option>
                </select>
              </div>

              <button className="novo-btn novo-btn-primary" style={{width: '100%', marginTop: '24px', display:'flex', alignItems:'center', justifyContent:'center', gap:'8px'}}>
                <Sparkles size={14} strokeWidth={2} />
                AI一键生成朋友圈图文
              </button>
            </div>
          </div>

          {/* Right: Output */}
          <div className="novo-card" style={{background: '#f8fafc', borderStyle: 'dashed'}}>
            <div className="novo-card-body">
              <h3 style={{marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px', fontSize: '15px', fontWeight: 700}}>
                <span style={{width: '24px', height: '24px', borderRadius: '50%', background: '#9ca3af', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 700, flexShrink: 0}}>2</span>
                生成效果预览
              </h3>

              <div className="wechat-preview">
                <div className="wechat-header">
                  <div className="wechat-avatar" style={{background:'#4f6ef4',color:'#fff',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:'700',fontSize:'14px',borderRadius:'6px'}}>王</div>
                  <div className="wechat-name">
                    <strong>王总｜AI传媒矩阵</strong>
                    <span>刚刚</span>
                  </div>
                </div>
                <div className="wechat-content">
                  <p>刚才一个做同城烘焙的实体店老板给我打电话，说上个月做的矩阵号，今天终于引爆了，光同城团购就卖了300多单！</p>
                  <br/>
                  <p>其实短视频获客没那么玄乎，核心就是：<br/>
                  1. 别总发打折，发"过程"（制作过程/排队过程）<br/>
                  2. 放弃泛粉，只打同城3公里标签<br/>
                  3. 用AI工具矩阵化分发，量变引起质变</p>
                  <br/>
                  <p>赚钱的本质是信息差，谁先掌握AI工具，谁就能降维打击。</p>
                  <br/>
                  <p className="wechat-link">#实体店引流 #短视频运营 #创业日常</p>
                </div>
                <div className="wechat-images">
                  <div className="wechat-img-placeholder">
                    <span>AI生成配图：同城获客数据面板图</span>
                  </div>
                </div>
              </div>

              <div style={{display: 'flex', gap: '10px', marginTop: '20px', flexWrap: 'wrap'}}>
                <button className="novo-btn novo-btn-primary" style={{flex: 1}}>一键同步发布</button>
                <button className="novo-btn novo-btn-secondary">存入草稿箱/计划表</button>
                <button className="novo-btn novo-btn-secondary novo-btn-sm">换一换</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: 发布计划日历 */}
      {activeTab === 'plan' && (
        <div className="animate-slide-in">
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px'}}>
            <div style={{display: 'flex', gap: '16px', fontSize: '13px', flexWrap: 'wrap'}}>
              {[['published','已发布','#22c55e'],['scheduled','已排期','#4f6ef4'],['draft','草稿','#f59e0b'],['empty','空档','#e5e7eb']].map(([s,l,c])=>(
                <div key={s} style={{display:'flex',alignItems:'center',gap:'5px'}}>
                  <div style={{width:'10px',height:'10px',borderRadius:'2px',background:c}}/>
                  <span style={{color:'#6b7280'}}>{l}</span>
                </div>
              ))}
            </div>
            <button className="novo-btn novo-btn-primary novo-btn-sm">+ AI批量生成本周计划</button>
          </div>

          <div style={{display:'grid',gridTemplateColumns:'repeat(7,1fr)',gap:'8px'}}>
            {PLAN_DATA.map(item => (
              <div key={item.id} style={{
                borderRadius:'12px', overflow:'hidden',
                border:`1px solid ${item.status==='published'?'rgba(34,197,94,0.3)':item.status==='scheduled'?'rgba(79,110,244,0.3)':item.status==='draft'?'rgba(245,158,11,0.3)':'#e5e7eb'}`,
                background: item.status==='published'?'rgba(34,197,94,0.03)':item.status==='scheduled'?'rgba(79,110,244,0.03)':'white',
              }}>
                {/* Day Header */}
                <div style={{padding:'10px 12px',borderBottom:'1px solid #f0f0f0',background:'#f8fafc',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                  <span style={{fontWeight:'700',fontSize:'13px', color: '#111827'}}>{item.day}</span>
                  <span style={{fontSize:'11px',color:'#9ca3af'}}>{item.date}</span>
                </div>

                {/* Content */}
                <div style={{padding:'12px',minHeight:'130px'}}>
                  {item.status === 'empty' ? (
                    <div style={{height:'100px',display:'flex',alignItems:'center',justifyContent:'center'}}>
                      <button style={{fontSize:'11px',color:'#9ca3af',background:'none',border:'1px dashed #d1d5db',borderRadius:'8px',padding:'5px 12px',cursor:'pointer'}}>+ 添加</button>
                    </div>
                  ) : (
                    <>
                      <div style={{fontSize:'10px',padding:'3px 8px',borderRadius:'20px',marginBottom:'8px',display:'inline-block', fontWeight: 600,
                        background:item.status==='published'?'rgba(34,197,94,0.12)':item.status==='scheduled'?'rgba(79,110,244,0.1)':'rgba(245,158,11,0.1)',
                        color:item.status==='published'?'#16a34a':item.status==='scheduled'?'#4f6ef4':'#d97706',
                      }}>
                        {item.status==='published'?'已发布':item.status==='scheduled'?`${item.time} 定时`:`草稿 ${item.time}`}
                      </div>
                      <div style={{fontSize:'12px',color:'#111827',lineHeight:'1.5',marginBottom:'8px'}}>{item.content}</div>
                      <div style={{fontSize:'10px',padding:'2px 8px',borderRadius:'20px',background:'#f3f4f6',color:'#6b7280',display:'inline-block',marginBottom:'8px', fontWeight: 500}}>{item.type}</div>
                      {item.status==='published' && (
                        <div style={{display:'flex',gap:'10px',fontSize:'11px',color:'#9ca3af'}}>
                          <span style={{display:'flex',alignItems:'center',gap:'3px'}}><ThumbsUp size={10} strokeWidth={2} /> {item.likes}</span>
                          <span style={{display:'flex',alignItems:'center',gap:'3px'}}><MessageCircle size={10} strokeWidth={2} /> {item.comments}</span>
                        </div>
                      )}
                      <div style={{display:'flex',gap:'4px',marginTop:'8px'}}>
                        {item.status==='draft' && <button style={{flex:1,padding:'5px',fontSize:'11px',borderRadius:'8px',border:'none',background:'#4f6ef4',color:'#fff',cursor:'pointer', fontWeight: 600}}>排期</button>}
                        <button style={{flex:1,padding:'5px',fontSize:'11px',borderRadius:'8px',border:'1px solid #e5e7eb',background:'white',color:'#6b7280',cursor:'pointer', fontWeight: 500}}>编辑</button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Weekly Stats */}
          <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:'12px',marginTop:'24px'}}>
            {[
              {label:'本周发布',value:'2条',color:'#16a34a'},
              {label:'计划排期',value:'2条',color:'#4f6ef4'},
              {label:'草稿待发',value:'2条',color:'#d97706'},
              {label:'互动总量',value:'50次',color:'#111827'},
            ].map(s=>(
              <div key={s.label} className="novo-card" style={{padding:'16px',textAlign:'center', border: '1px solid #f0f0f0'}}>
                <div style={{fontSize:'22px',fontWeight:'800',color:s.color}}>{s.value}</div>
                <div style={{fontSize:'12px',color:'#9ca3af',marginTop:'4px'}}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: 互动与转化追踪 */}
      {activeTab === 'interaction' && (
        <div className="animate-slide-in">
          <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:'12px',marginBottom:'24px'}}>
            {[
              {label:'A类高意向',value:interactions.filter(i=>i.tag.startsWith('A')).length,color:'#dc2626',bg:'rgba(220,38,38,0.06)'},
              {label:'待回复',value:interactions.filter(i=>!i.replied).length,color:'#d97706',bg:'rgba(217,119,6,0.06)'},
              {label:'已回复',value:interactions.filter(i=>i.replied).length,color:'#16a34a',bg:'rgba(22,163,74,0.06)'},
              {label:'今日互动',value:interactions.length,color:'#4f6ef4',bg:'rgba(79,110,244,0.06)'},
            ].map(s=>(
              <div key={s.label} style={{padding:'16px',background:s.bg,border:`1px solid ${s.color}20`,borderRadius:'12px',textAlign:'center'}}>
                <div style={{fontSize:'26px',fontWeight:'800',color:s.color}}>{s.value}</div>
                <div style={{fontSize:'12px',color:'#9ca3af',marginTop:'4px'}}>{s.label}</div>
              </div>
            ))}
          </div>

          <div style={{display:'flex',flexDirection:'column',gap:'12px'}}>
            {interactions.map((item,idx)=>(
              <div key={idx} className="novo-card" style={{
                padding:'16px',
                border:`1px solid ${item.replied?'#f0f0f0':'rgba(217,119,6,0.25)'}`,
                borderRadius:'12px',
              }}>
                <div style={{display:'flex',gap:'14px',alignItems:'flex-start'}}>
                  <div style={{width:'40px',height:'40px',borderRadius:'50%',background:item.avatarBg,display:'flex',alignItems:'center',justifyContent:'center',fontSize:'15px',fontWeight:'700',color:'#fff',flexShrink:0}}>
                    {item.avatar}
                  </div>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{display:'flex',alignItems:'center',gap:'10px',marginBottom:'6px', flexWrap: 'wrap'}}>
                      <span style={{fontWeight:'700',fontSize:'14px', color: '#111827'}}>{item.name}</span>
                      <span className={`novo-badge ${item.tag.startsWith('A') ? 'novo-badge-red' : item.tag.startsWith('B') ? 'novo-badge-blue' : 'novo-badge-gray'}`}
                        style={{fontSize:'11px', padding: '2px 8px'}}
                      >{item.tag}</span>
                      <span style={{fontSize:'12px',color:'#6b7280'}}>{item.action}</span>
                      <span style={{fontSize:'11px',color:'#9ca3af',marginLeft:'auto'}}>{item.time}</span>
                    </div>
                    {item.content && (
                      <div style={{fontSize:'13px',color:'#374151',background:'#f8fafc',padding:'8px 12px',borderRadius:'10px',marginBottom:'10px', lineHeight: 1.5}}>
                        &ldquo;{item.content}&rdquo;
                      </div>
                    )}
                    {replyingTo===idx ? (
                      <div>
                        <div style={{display:'flex',gap:'6px',marginBottom:'8px',flexWrap:'wrap'}}>
                          {REPLY_TEMPLATES.map((t,ti)=>(
                            <button key={ti} className="novo-tag novo-tag-blue" style={{cursor:'pointer', fontSize:'11px'}}
                              onClick={()=>setReplyText(t)}>模板{ti+1}</button>
                          ))}
                        </div>
                        <div style={{display:'flex',gap:'8px'}}>
                          <input style={{flex:1,padding:'10px 14px',borderRadius:'12px',border:'1.5px solid #e5e7eb',background:'white',color:'#111827',fontSize:'13px', outline: 'none'}}
                            placeholder="输入回复内容..." value={replyText} onChange={e=>setReplyText(e.target.value)}/>
                          <button className="novo-btn novo-btn-primary novo-btn-sm"
                            onClick={()=>{
                              setInteractions(prev=>prev.map((it,i)=>i===idx?{...it,replied:true}:it));
                              setReplyingTo(null); setReplyText('');
                            }}>发送</button>
                          <button className="novo-btn novo-btn-secondary novo-btn-sm"
                            onClick={()=>{setReplyingTo(null);setReplyText('');}}>取消</button>
                        </div>
                      </div>
                    ) : (
                      <div style={{display:'flex',gap:'8px', flexWrap: 'wrap'}}>
                        {!item.replied && item.content && (
                          <button className="novo-btn novo-btn-primary novo-btn-sm" style={{display:'flex',alignItems:'center',gap:'5px'}}
                            onClick={()=>setReplyingTo(idx)}><MessageCircle size={12} strokeWidth={2} /> AI辅助回复</button>
                        )}
                        {item.tag.startsWith('A') && (
                          <button className="novo-btn novo-btn-sm" style={{border: '1px solid #22c55e', color: '#16a34a', background: 'rgba(22,197,94,0.06)'}}>
                            → 加入跟进池
                          </button>
                        )}
                        {item.replied && <span className="novo-badge novo-badge-green" style={{fontSize:'11px'}}>已回复</span>}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function WeChatMomentsPage() {
  return <Suspense><WeChatMomentsInner /></Suspense>;
}
