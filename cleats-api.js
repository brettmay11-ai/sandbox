const crypto = require('node:crypto');

module.exports = async function cleats({request,response,pathname,user,pool,sendJson,readJson}) {
  const reply = (status,data) => sendJson(response,status,data);
  const review = pathname === '/api/cleats/review';
  if (!user) return reply(401,{error:'Sign in first.'});
  if (user.role !== (review ? 'super_admin' : 'student')) return reply(403,{error:'Access denied.'});
  if (request.method === 'GET') {
    if (review) {
      const result = await pool.query(`SELECT s.code,s.cause,s.story,s.submitted_at,s.drawing,
        u.display_name,u.selected_team,c.name AS class_name
        FROM cleat_stories_2026 s JOIN users u ON u.id=s.student_id
        LEFT JOIN classes c ON c.id=u.class_id WHERE s.submitted_at IS NOT NULL
        ORDER BY s.submitted_at DESC`);
      return reply(200,{stories:result.rows});
    }
    const code = crypto.randomBytes(4).toString('hex').toUpperCase();
    await pool.query('INSERT INTO cleat_stories_2026(student_id,code) VALUES($1,$2) ON CONFLICT(student_id) DO NOTHING',[user.id,code]);
    const result = await pool.query('SELECT code,cause,story,submitted_at FROM cleat_stories_2026 WHERE student_id=$1',[user.id]);
    return reply(200,result.rows[0]);
  }
  if (request.method !== 'POST') return reply(405,{error:'Unsupported method.'});
  if (!request.headers['content-type']?.startsWith('application/json')) return reply(415,{error:'JSON required.'});
  const body = await readJson(request);
  if (review) {
    if (!/^[0-9A-F]{8}$/.test(body.code) || typeof body.drawing !== 'string' || body.drawing.length>150) return reply(400,{error:'Check code and filename.'});
    const result = await pool.query('UPDATE cleat_stories_2026 SET drawing=$1 WHERE code=$2 AND submitted_at IS NOT NULL RETURNING code',[body.drawing.trim()||null,body.code]);
    return result.rowCount ? reply(200,{ok:true}) : reply(404,{error:'Submission missing.'});
  }
  const {cause,story,submit}=body;
  if (typeof cause!=='string'||typeof story!=='string'||typeof submit!=='boolean'||cause.length>80||story.length>1500||
      (submit&&(!cause.trim()||!story.trim()))) return reply(400,{error:'Add your cause and story before submitting.'});
  const result = await pool.query(`UPDATE cleat_stories_2026 SET cause=$1,story=$2,
    submitted_at=CASE WHEN $3 THEN NOW() ELSE NULL END
    WHERE student_id=$4 AND submitted_at IS NULL AND code=$5 RETURNING submitted_at`,
    [cause.trim(),story.trim(),submit,user.id,body.code]);
  return result.rowCount ? reply(200,result.rows[0]) : reply(409,{error:'Refresh to check your submission.'});
};

