import { useEffect, useState } from 'react';
import { Mail, Save, Loader2, Lock, Eye, EyeOff, Send } from 'lucide-react';
import api, { errMsg } from '../../lib/api';
import { usePopup } from '../context/PopupContext';
import { FieldGrid } from '../components/Fields';
import PageHeader from '../components/PageHeader';

// The current server/.env values are shown as placeholders: they are used while a field is empty
const fieldsFor = (d) => [
  { name: 'host', label: 'SMTP host', type: 'text', half: true, placeholder: d.host || 'smtp.gmail.com' },
  { name: 'port', label: 'SMTP port', type: 'text', half: true, placeholder: d.port, hint: '587 for most providers, 465 for SSL' },
  { name: 'user', label: 'SMTP username', type: 'text', placeholder: d.user || 'yourname@gmail.com', hint: 'The email account that sends the messages' },
  { name: 'mail_to', label: 'Send enquiries to', type: 'text', placeholder: d.mail_to || d.user, hint: 'Website enquiries arrive here. For more than one address, separate them with commas.' },
];

const PASSWORD_HINT = {
  saved: 'A password is saved. Leave this empty to keep it.',
  env: 'The password from the server file (.env) is in use. Type one here to replace it.',
  none: 'No password yet. For Gmail, use an app password, not your normal password.',
};

export default function SmtpSettings() {
  const { notify } = usePopup();
  const [data, setData] = useState(null); // { values, defaults, password, ready }
  const [values, setValues] = useState({});
  const [password, setPassword] = useState('');
  const [clear, setClear] = useState(false);
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState('');

  const load = (d) => { setData(d); setValues(d.values); setPassword(''); setClear(false); };
  useEffect(() => { api.get('/admin/smtp').then((r) => load(r.data)).catch((err) => notify.error(errMsg(err))); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const changed = data && (password || clear || Object.keys(data.values).some((k) => data.values[k] !== values[k]));

  const save = async () => {
    setBusy('save');
    try {
      load((await api.put('/admin/smtp', { ...values, password, clear_password: clear })).data);
      notify.success('Email settings saved', 'They are used from the next enquiry on.');
    } catch (err) { notify.error(errMsg(err)); } finally { setBusy(''); }
  };

  const test = async () => {
    setBusy('test');
    try {
      const { data: r } = await api.post('/admin/smtp/test');
      notify.success('Test email sent', `Check the inbox of ${r.to}.`);
    } catch (err) { notify.error(errMsg(err)); } finally { setBusy(''); }
  };

  return (
    <div className="adm-page">
      <PageHeader icon={Mail} title="Email (SMTP)" subtitle="The email account that sends website enquiries to you.">
        <button className="adm-btn adm-btn--soft" onClick={test} disabled={!data?.ready || changed || !!busy} title={changed ? 'Save your changes first' : undefined}>
          {busy === 'test' ? <Loader2 className="adm-spin" size={17} /> : <Send size={17} />}Send test email
        </button>
        <button className="adm-btn adm-btn--primary" onClick={save} disabled={!changed || !!busy}>
          {busy === 'save' ? <Loader2 className="adm-spin" size={17} /> : <Save size={17} />}Save settings
        </button>
      </PageHeader>
      {!data ? <div className="adm-center"><span className="adm-spinner" /></div> : (
        <div className="adm-card adm-editor">
          <div className="adm-editor__body">
            <FieldGrid fields={fieldsFor(data.defaults)} values={values} onChange={setValues} />
            <label className="adm-field" style={{ marginTop: 18 }}>
              <span className="adm-label">SMTP password</span>
              <div className="adm-input-icon"><Lock size={18} />
                <input type={show ? 'text' : 'password'} value={password} autoComplete="new-password" disabled={clear} style={{ paddingLeft: 44 }}
                  placeholder={data.password === 'none' ? '' : '••••••••'} onChange={(e) => setPassword(e.target.value)} />
                <button type="button" className="adm-input-icon__eye" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
              </div>
              <small className="adm-hint">{clear ? 'The saved password will be removed when you save.' : PASSWORD_HINT[data.password]}</small>
            </label>
            {data.password === 'saved' && !password && (
              <button type="button" className="adm-btn adm-btn--soft adm-btn--sm" style={{ marginTop: 10 }} onClick={() => setClear(!clear)}>
                {clear ? 'Keep the saved password' : 'Remove the saved password'}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
