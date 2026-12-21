/* YOUR BACKEND. Put API keys and other sensitive stuff here */

const express = require('express');
const bodyParser = require('body-parser');
const supabaseClient = require('@supabase/supabase-js');
const { isValidStateAbbreviation } = require('usa-state-validator');
const dotenv = require('dotenv');
const path = require('path');

const app = express();
const port = 3000;
dotenv.config();

app.use(bodyParser.json());
app.use(express.static(__dirname + '/public'));

// sensitive data!!!!11
// Initialize Supabase Client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const supabase = supabaseUrl && supabaseKey
	? supabaseClient.createClient(supabaseUrl, supabaseKey)
	: null;

if (!supabase) {
	console.error('Supabase is not configured. Saved-skin API requests will be unavailable.');
}

app.get('/', (req, res) => {
	res.sendFile(path.join(__dirname, 'public', 'homepage.html'));
})

const visitorIdPattern = /^[A-Za-z0-9-]{1,64}$/;
const skinUuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

app.use('/api/saved-skins', (req, res, next) => {
	if (!supabase) {
		return res.status(503).json({ error: 'Saved skins are not configured on this server' });
	}

	next();
});

app.get('/api/saved-skins/:visitorId', async (req, res) => {
	const { visitorId } = req.params;
	if (!visitorIdPattern.test(visitorId)) {
		return res.status(400).json({ error: 'Invalid visitor ID' });
	}

	const { data, error } = await supabase
		.from('saved_skins')
		.select('skin_uuid')
		.eq('visitor_id', visitorId);

	if (error) {
		console.error('Unable to fetch saved skins:', error);
		return res.status(500).json({ error: 'Unable to load saved skins' });
	}

	return res.json({ skinIds: data.map(row => row.skin_uuid) });
});

app.post('/api/saved-skins/:visitorId', async (req, res) => {
	const { visitorId } = req.params;
	const skinUuid = req.body && req.body.skinUuid;
	if (!visitorIdPattern.test(visitorId) || !skinUuidPattern.test(skinUuid || '')) {
		return res.status(400).json({ error: 'Invalid visitor ID or skin UUID' });
	}

	const { error } = await supabase
		.from('saved_skins')
		.upsert(
			{ visitor_id: visitorId, skin_uuid: skinUuid },
			{ onConflict: 'visitor_id,skin_uuid', ignoreDuplicates: true }
		);

	if (error) {
		console.error('Unable to save skin:', error);
		return res.status(500).json({ error: 'Unable to save skin' });
	}

	return res.status(204).end();
});

app.delete('/api/saved-skins/:visitorId/:skinUuid', async (req, res) => {
	const { visitorId, skinUuid } = req.params;
	if (!visitorIdPattern.test(visitorId) || !skinUuidPattern.test(skinUuid)) {
		return res.status(400).json({ error: 'Invalid visitor ID or skin UUID' });
	}

	const { error } = await supabase
		.from('saved_skins')
		.delete()
		.eq('visitor_id', visitorId)
		.eq('skin_uuid', skinUuid);

	if (error) {
		console.error('Unable to remove saved skin:', error);
		return res.status(500).json({ error: 'Unable to remove saved skin' });
	}

	return res.status(204).end();
});

app.get('/customers', async (req, res) => {
	/* Remnant of Prof. Dash's Week 13 example  ######## */
	console.log('Attempting to get all Customers');

	const { data, error } = await supabase.from('customer').select();

	if (error) {
		console.log(`Error: ${JSON.stringify(error)}`);
		res.statusCode = 500;
		res.json({
		message: 'An error occurred when attempting to retrieve your data',
		});
	} else {
		console.log(`Recieved Data: ${JSON.stringify(data)}`);
		res.json(data);
	}
});

app.post('/customer', async (req, res) => {
	/* Remnant of Prof. Dash's Week 13 example  ######## */
  console.log('Attempting to add Customer');
  console.log(`Request: ${JSON.stringify(req.body)}`);

  const firstName = req.body.firstName;
  const lastName = req.body.lastName;
  const state = req.body.state;

  if (!isValidStateAbbreviation(state)) {
    console.log(`State: ${state} is Invalid`);
    res.statusCode = 400;
    res.json({
      message: `${state} is not a valid 2 Letter Abbreviation for a state`,
    });
    return;
  }

  const { data, error } = await supabase
    .from('customer')
    .insert([
      {
        customer_first_name: firstName,
        customer_last_name: lastName,
        customer_state: state,
      },
    ])
    .select();

  if (error) {
    console.log(`Error: ${JSON.stringify(error)}`);
    res.statusCode = 500;
    res.json({
      message: 'An error occurred when attempting to save your data',
    });
  } else {
    console.log(`Saved Data: ${JSON.stringify(data)}`);
    res.json(data);
  }
});

app.listen(port, () => {
  console.log(`Valorant App is available on port: ${port}`);
});